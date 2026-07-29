/**
 * Direct Google Gemini API client.
 * Bypasses Emergent LLM proxy — uses the user's own GEMINI_API_KEY for unlimited quota.
 *
 * Exposes the SAME interfaces as before (llmJSON, llmChat, getLLM, safeParseJSON)
 * so no other file in the app needs to change.
 */
import { jsonrepair } from 'jsonrepair';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

// Emergent-compat model names → Gemini native names.
export const MODELS = {
  GEMINI_FLASH: 'gemini-flash-latest',
  GEMINI_PRO: 'gemini-pro-latest',
  CLAUDE: 'gemini-flash-latest',
  GPT4O: 'gemini-flash-latest',
  GPT4O_MINI: 'gemini-flash-lite-latest',
};

function stripPrefix(model) {
  // Accept 'gemini/gemini-2.5-flash' or 'models/gemini-2.5-flash' etc.
  let m = String(model || DEFAULT_MODEL).trim();
  m = m.replace(/^gemini\//, '').replace(/^models\//, '');
  // Map any non-Gemini names to default Gemini
  if (!m.startsWith('gemini')) m = DEFAULT_MODEL;
  return m;
}

// ---- Concurrency limiter (Gemini free tier has RPM limits too) ----
const MAX_CONCURRENT = 2;
let _active = 0;
const _queue = [];
async function acquireSlot() {
  if (_active < MAX_CONCURRENT) { _active++; return; }
  await new Promise((resolve) => _queue.push(resolve));
  _active++;
}
function releaseSlot() {
  _active--;
  const next = _queue.shift();
  if (next) next();
}

// ---- Rate limiter (RPM) ----
// Free tier Gemini = 20 req/min. Use 15 to leave headroom. Set env GEMINI_RPM to override.
const RPM_LIMIT = Number(process.env.GEMINI_RPM || 15);
const _reqTimestamps = [];
async function acquireRpmSlot() {
  const now = Date.now();
  // Purge older than 60s
  while (_reqTimestamps.length && now - _reqTimestamps[0] > 60_000) _reqTimestamps.shift();
  if (_reqTimestamps.length >= RPM_LIMIT) {
    const waitMs = 60_000 - (now - _reqTimestamps[0]) + 500;
    // eslint-disable-next-line no-console
    console.warn(`[Gemini] RPM limit reached (${RPM_LIMIT}). Waiting ${Math.round(waitMs / 1000)}s`);
    await new Promise((r) => setTimeout(r, waitMs));
    return acquireRpmSlot();
  }
  _reqTimestamps.push(Date.now());
}

async function callWithRetry(fn, { maxAttempts = 6 } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try { return await fn(); }
    catch (e) {
      lastErr = e;
      const msg = String(e?.message || '');
      const status = e?.status || 0;

      const isBudget = msg.includes('Budget has been exceeded');
      if (isBudget) {
        const nice = new Error('LLM bütçesi tükendi. Universal key kullanıyorsanız Emergent Profile > Universal Key üzerinden bakiye ekleyin. Kendi Gemini key\'inizi kullanıyorsanız Google Cloud kotanızı kontrol edin.');
        nice.status = 402;
        throw nice;
      }

      const isRateLimit = status === 429 || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota') || msg.includes('rate');
      const isRetryable = isRateLimit || status === 500 || status === 502 || status === 503 || status === 504 ||
        msg.includes('overloaded') || msg.includes('unavailable');

      if (!isRetryable || attempt === maxAttempts) throw e;

      // Try to parse Google's "Please retry in Xs" from the error message
      let waitMs = 0;
      const retryMatch = msg.match(/retry in ([\d.]+)s/i);
      if (retryMatch) waitMs = Math.ceil(parseFloat(retryMatch[1]) * 1000) + 500;
      if (!waitMs) waitMs = [2000, 5000, 10000, 20000, 35000, 60000][attempt - 1] || 60000;

      // eslint-disable-next-line no-console
      console.warn(`[Gemini] retry ${attempt}/${maxAttempts} after ${Math.round(waitMs / 1000)}s (${status || 'err'}) ${msg.slice(0, 100)}`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastErr;
}

async function throttledCall(fn) {
  await acquireSlot();
  try {
    await acquireRpmSlot();
    return await callWithRetry(fn);
  }
  finally { releaseSlot(); }
}

async function geminiFetch(model, payload) {
  if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY tanımlı değil. /app/frontend/.env dosyasına ekleyin.');
  const url = `${GEMINI_BASE}/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    const err = new Error(`Gemini API ${res.status}: ${text.slice(0, 500)}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

function extractText(response) {
  const parts = response?.candidates?.[0]?.content?.parts || [];
  return parts.map(p => p.text || '').join('');
}

/**
 * Very robust JSON extraction & repair.
 */
export function safeParseJSON(raw) {
  if (raw == null) return null;
  let text = String(raw).trim();
  if (!text) return null;
  try { return JSON.parse(text); } catch {}
  let cleaned = text.replace(/```(?:json|JSON)?\s*/g, '').replace(/```\s*/g, '').trim();
  try { return JSON.parse(cleaned); } catch {}
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  let startIdx = -1;
  if (firstBrace === -1 && firstBracket === -1) return null;
  if (firstBrace === -1) startIdx = firstBracket;
  else if (firstBracket === -1) startIdx = firstBrace;
  else startIdx = Math.min(firstBrace, firstBracket);
  let candidate = cleaned.slice(startIdx);
  const lastClose = Math.max(candidate.lastIndexOf('}'), candidate.lastIndexOf(']'));
  if (lastClose > 0) candidate = candidate.slice(0, lastClose + 1);
  try { return JSON.parse(candidate); } catch {}
  try { const repaired = jsonrepair(candidate); return JSON.parse(repaired); } catch {}
  try { const repaired = jsonrepair(cleaned); return JSON.parse(repaired); } catch {}
  return null;
}

/**
 * Convert OpenAI-style messages ({role, content}) to Gemini contents.
 * Handles vision: content can be an array like [{type:'text',text},{type:'image_url',image_url:{url}}]
 */
async function toGeminiContents(messages) {
  const contents = [];
  let systemInstruction = null;
  for (const msg of messages) {
    const role = msg.role === 'assistant' ? 'model' : (msg.role === 'system' ? 'system' : 'user');
    let parts = [];
    if (typeof msg.content === 'string') {
      parts.push({ text: msg.content });
    } else if (Array.isArray(msg.content)) {
      for (const c of msg.content) {
        if (c.type === 'text') parts.push({ text: c.text });
        else if (c.type === 'image_url') {
          const url = c.image_url?.url || '';
          if (url.startsWith('data:')) {
            const [meta, data] = url.split(',');
            const mime = /data:([^;]+)/.exec(meta)?.[1] || 'image/jpeg';
            parts.push({ inline_data: { mime_type: mime, data } });
          } else {
            // Fetch remote image and inline it as base64
            try {
              const r = await fetch(url);
              const buf = Buffer.from(await r.arrayBuffer());
              const mime = r.headers.get('content-type') || 'image/jpeg';
              parts.push({ inline_data: { mime_type: mime, data: buf.toString('base64') } });
            } catch {
              parts.push({ text: `[image at ${url}]` });
            }
          }
        }
      }
    }
    if (role === 'system') {
      systemInstruction = { parts };
    } else {
      contents.push({ role, parts });
    }
  }
  return { contents, systemInstruction };
}

/**
 * Returns an OpenAI-compatible facade so existing route.js code
 * (client.chat.completions.create) keeps working.
 */
export function getLLM() {
  return {
    chat: {
      completions: {
        create: async ({ model, messages, temperature = 0.7, max_tokens = 8000, response_format } = {}) => {
          const m = stripPrefix(model);
          const { contents, systemInstruction } = await toGeminiContents(messages || []);
          const payload = {
            contents,
            generationConfig: {
              temperature,
              maxOutputTokens: max_tokens,
            },
          };
          if (systemInstruction) payload.systemInstruction = systemInstruction;
          if (response_format?.type === 'json_object') {
            payload.generationConfig.responseMimeType = 'application/json';
          }
          const data = await throttledCall(() => geminiFetch(m, payload));
          const text = extractText(data);
          // Mimic OpenAI response shape
          return {
            choices: [{ message: { role: 'assistant', content: text } }],
            usage: data?.usageMetadata,
          };
        },
      },
    },
  };
}

export async function llmJSON({ system, user, model = DEFAULT_MODEL, temperature = 0.7, max_tokens = 8000 }) {
  const m = stripPrefix(model);
  const payload = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: 'user', parts: [{ text: user }] }],
    generationConfig: {
      temperature,
      maxOutputTokens: max_tokens,
      // Gemini native JSON mode — much more reliable than prompt-only JSON.
      responseMimeType: 'application/json',
    },
  };
  const data = await throttledCall(() => geminiFetch(m, payload));
  const text = extractText(data);
  const parsed = safeParseJSON(text);
  if (parsed !== null && parsed !== undefined) return parsed;

  // Retry once with slightly stricter prompt
  const retryPayload = {
    systemInstruction: { parts: [{ text: system + '\n\nCritical: ONLY valid, complete JSON. No prose, no markdown, no code fences.' }] },
    contents: [{ role: 'user', parts: [{ text: user + '\n\nÖnceki yanıt bozuk JSON idi. Şimdi eksiksiz, geçerli JSON dön. Dizi eleman sayısını mecbursan azalt ama JSON kapatmayı unutma.' }] }],
    generationConfig: {
      temperature: Math.max(0.2, temperature - 0.3),
      maxOutputTokens: max_tokens,
      responseMimeType: 'application/json',
    },
  };
  const data2 = await throttledCall(() => geminiFetch(m, retryPayload));
  const text2 = extractText(data2);
  const parsed2 = safeParseJSON(text2);
  if (parsed2 !== null && parsed2 !== undefined) return parsed2;

  throw new Error('Model did not return valid JSON after retry');
}

export async function llmChat({ system, messages, model = DEFAULT_MODEL, temperature = 0.7, max_tokens = 4000 }) {
  const m = stripPrefix(model);
  const openaiMsgs = [{ role: 'system', content: system }, ...messages];
  const { contents, systemInstruction } = await toGeminiContents(openaiMsgs);
  const payload = {
    contents,
    generationConfig: { temperature, maxOutputTokens: max_tokens },
  };
  if (systemInstruction) payload.systemInstruction = systemInstruction;
  const data = await throttledCall(() => geminiFetch(m, payload));
  return extractText(data);
}
