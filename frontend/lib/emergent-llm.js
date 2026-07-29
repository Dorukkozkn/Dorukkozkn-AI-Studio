/**
 * Hybrid LLM Client
 *
 * PRIMARY:   Emergent LLM Universal Key (no RPM limit, $ budget based)
 * FALLBACK:  User's own Gemini API key (unlimited on paid tier, 20 RPM on free)
 *
 * Automatic failover:
 *  - If Emergent returns budget_exceeded → switch to Gemini direct
 *  - If Gemini returns 429 rate limit → retry with retry-after
 *  - Both are tried before throwing
 *
 * Exposes: getLLM(), llmJSON(), llmChat(), safeParseJSON()
 * OpenAI-compatible facade so no other file changes.
 */
import { jsonrepair } from 'jsonrepair';

const EMERGENT_KEY = process.env.EMERGENT_LLM_KEY;
const EMERGENT_BASE = process.env.EMERGENT_LLM_BASE_URL || 'https://integrations.emergentagent.com/llm';
const GEMINI_KEY = process.env.GEMINI_API_KEY;
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

// Default model IDs (Emergent format for its call, Gemini native for fallback)
const EMERGENT_MODEL = 'gemini/gemini-2.5-flash';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';

// After this many consecutive Emergent budget errors, prefer Gemini for a while.
let _emergentDisabledUntil = 0;
function isEmergentAvailable() {
  return EMERGENT_KEY && Date.now() >= _emergentDisabledUntil;
}
function disableEmergentFor(ms) {
  _emergentDisabledUntil = Date.now() + ms;
}

export const MODELS = {
  GEMINI_FLASH: 'gemini-flash-latest',
  GEMINI_PRO: 'gemini-pro-latest',
  CLAUDE: 'gemini-flash-latest',
  GPT4O: 'gemini-flash-latest',
  GPT4O_MINI: 'gemini-flash-lite-latest',
};

// ---------- Concurrency ----------
const MAX_CONCURRENT = 3;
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

// ---------- Gemini RPM tracker ----------
const GEMINI_RPM = Number(process.env.GEMINI_RPM || 15);
const _geminiTimestamps = [];
async function acquireGeminiRpm() {
  const now = Date.now();
  while (_geminiTimestamps.length && now - _geminiTimestamps[0] > 60_000) _geminiTimestamps.shift();
  if (_geminiTimestamps.length >= GEMINI_RPM) {
    const waitMs = 60_000 - (now - _geminiTimestamps[0]) + 500;
    // eslint-disable-next-line no-console
    console.warn(`[Gemini-direct] RPM limit ${GEMINI_RPM} reached. Waiting ${Math.round(waitMs / 1000)}s`);
    await new Promise((r) => setTimeout(r, waitMs));
    return acquireGeminiRpm();
  }
  _geminiTimestamps.push(Date.now());
}

// ---------- Robust JSON extraction ----------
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
  try { return JSON.parse(jsonrepair(candidate)); } catch {}
  try { return JSON.parse(jsonrepair(cleaned)); } catch {}
  return null;
}

// ---------- Message conversion ----------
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
            try {
              const r = await fetch(url);
              const buf = Buffer.from(await r.arrayBuffer());
              const mime = r.headers.get('content-type') || 'image/jpeg';
              parts.push({ inline_data: { mime_type: mime, data: buf.toString('base64') } });
            } catch { parts.push({ text: `[image at ${url}]` }); }
          }
        }
      }
    }
    if (role === 'system') systemInstruction = { parts };
    else contents.push({ role, parts });
  }
  return { contents, systemInstruction };
}

// ---------- Provider: Emergent (OpenAI-compatible proxy) ----------
async function callEmergent({ messages, temperature, max_tokens, response_format }) {
  const openaiMsgs = messages.map(m => ({ role: m.role, content: m.content }));
  const body = {
    model: EMERGENT_MODEL,
    messages: openaiMsgs,
    temperature,
    max_tokens,
  };
  if (response_format?.type === 'json_object') body.response_format = response_format;

  const res = await fetch(`${EMERGENT_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${EMERGENT_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    const err = new Error(`Emergent ${res.status}: ${t.slice(0, 500)}`);
    err.status = res.status;
    err.provider = 'emergent';
    err.rawText = t;
    throw err;
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

// ---------- Provider: Gemini direct ----------
async function callGeminiDirect({ messages, temperature, max_tokens, response_format }) {
  if (!GEMINI_KEY) throw new Error('GEMINI_API_KEY yok');
  const { contents, systemInstruction } = await toGeminiContents(messages);
  const payload = {
    contents,
    generationConfig: { temperature, maxOutputTokens: max_tokens },
  };
  if (systemInstruction) payload.systemInstruction = systemInstruction;
  if (response_format?.type === 'json_object') payload.generationConfig.responseMimeType = 'application/json';

  await acquireGeminiRpm();
  const res = await fetch(`${GEMINI_BASE}/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const t = await res.text();
    const err = new Error(`Gemini ${res.status}: ${t.slice(0, 500)}`);
    err.status = res.status;
    err.provider = 'gemini';
    err.rawText = t;
    throw err;
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
}

// ---------- Retry wrapper with provider fallback ----------
function isBudgetErr(msg) {
  return msg.includes('Budget has been exceeded') || msg.includes('budget_exceeded');
}
function isRateLimitErr(msg, status) {
  return status === 429 || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('rate') || msg.includes('quota');
}
function parseRetryAfterMs(msg) {
  const m = msg.match(/retry in ([\d.]+)s/i);
  if (m) return Math.ceil(parseFloat(m[1]) * 1000) + 500;
  return 0;
}

async function callWithFallback(spec) {
  const attempts = [];
  const tryProviders = [];
  if (isEmergentAvailable()) tryProviders.push('emergent');
  if (GEMINI_KEY) tryProviders.push('gemini');
  if (tryProviders.length === 0) throw new Error('Ne EMERGENT_LLM_KEY ne GEMINI_API_KEY tanımlı.');

  let lastErr;
  for (const provider of tryProviders) {
    for (let attempt = 1; attempt <= 5; attempt++) {
      try {
        if (provider === 'emergent') return await callEmergent(spec);
        return await callGeminiDirect(spec);
      } catch (e) {
        lastErr = e;
        const msg = String(e?.message || '');
        const status = e?.status || 0;
        attempts.push(`${provider} attempt ${attempt}: ${status} ${msg.slice(0, 80)}`);

        // Emergent budget exceeded — briefly prefer gemini; will re-check emergent shortly.
        if (provider === 'emergent' && isBudgetErr(msg)) {
          disableEmergentFor(60 * 1000); // 60 seconds — recovers quickly after user tops up
          // eslint-disable-next-line no-console
          console.warn('[LLM] Emergent budget exceeded, switching to Gemini direct (will retry Emergent in 60s)');
          break; // move to next provider
        }

        // Rate-limit / transient → retry
        if (isRateLimitErr(msg, status) || status >= 500) {
          if (attempt === 5) break;
          let waitMs = parseRetryAfterMs(msg);
          if (!waitMs) waitMs = [2000, 5000, 10000, 20000, 35000][attempt - 1] || 30000;
          // eslint-disable-next-line no-console
          console.warn(`[LLM] ${provider} retry ${attempt}/5 in ${Math.round(waitMs / 1000)}s`);
          await new Promise((r) => setTimeout(r, waitMs));
          continue;
        }

        // Non-retryable → try next provider
        break;
      }
    }
  }
  const detail = attempts.join(' | ');
  const err = new Error(`Tüm LLM sağlayıcılar başarısız: ${detail}`);
  err.cause = lastErr;
  throw err;
}

async function throttled(spec) {
  await acquireSlot();
  try { return await callWithFallback(spec); }
  finally { releaseSlot(); }
}

// ---------- OpenAI-compatible facade (used by route.js for vision) ----------
export function getLLM() {
  return {
    chat: {
      completions: {
        create: async ({ model, messages, temperature = 0.7, max_tokens = 8000, response_format } = {}) => {
          const text = await throttled({ messages: messages || [], temperature, max_tokens, response_format });
          return {
            choices: [{ message: { role: 'assistant', content: text } }],
          };
        },
      },
    },
  };
}

// ---------- High-level helpers ----------
export async function llmJSON({ system, user, model, temperature = 0.7, max_tokens = 8000 }) {
  const spec = {
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature,
    max_tokens,
    response_format: { type: 'json_object' },
  };
  const text = await throttled(spec);
  const parsed = safeParseJSON(text);
  if (parsed !== null && parsed !== undefined) return parsed;

  // Retry with stricter prompt
  const spec2 = {
    messages: [
      { role: 'system', content: system + '\n\nCRITICAL: ONLY valid complete JSON. No prose, no markdown, no fences.' },
      { role: 'user', content: user + '\n\nÖnceki yanıt bozuk JSON idi. Şimdi tam ve geçerli JSON dön.' },
    ],
    temperature: Math.max(0.2, temperature - 0.3),
    max_tokens,
    response_format: { type: 'json_object' },
  };
  const text2 = await throttled(spec2);
  const parsed2 = safeParseJSON(text2);
  if (parsed2 !== null && parsed2 !== undefined) return parsed2;

  throw new Error('Model geçerli JSON döndürmedi');
}

export async function llmChat({ system, messages, model, temperature = 0.7, max_tokens = 4000 }) {
  const spec = {
    messages: [{ role: 'system', content: system }, ...messages],
    temperature,
    max_tokens,
  };
  return await throttled(spec);
}
