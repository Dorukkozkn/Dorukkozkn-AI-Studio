/**
 * Hybrid LLM Client — provider chain with automatic failover.
 *
 * PRIMARY:   OpenAI (user's own sk-proj-... key)  — GPT-4o-mini default
 * FALLBACK1: Emergent LLM Universal Key
 * FALLBACK2: User's own Gemini API key (free/paid tier)
 *
 * Automatic failover:
 *  - If OpenAI returns quota/billing error → try Emergent
 *  - If Emergent returns budget_exceeded → try Gemini
 *  - If Gemini returns 429 → retry-after / next attempt
 *
 * Exposes: getLLM() (OpenAI-compatible facade), llmJSON(), llmChat(), safeParseJSON().
 */
import { jsonrepair } from 'jsonrepair';

const OPENAI_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const OPENAI_BASE = 'https://api.openai.com/v1';

const EMERGENT_KEY = process.env.EMERGENT_LLM_KEY;
const EMERGENT_BASE = process.env.EMERGENT_LLM_BASE_URL || 'https://integrations.emergentagent.com/llm';
const EMERGENT_MODEL = 'gpt-4o-mini';

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

// Temporary disable timers (in-memory)
let _openaiDisabledUntil = 0;
let _emergentDisabledUntil = 0;
const isOpenAIAvailable = () => OPENAI_KEY && Date.now() >= _openaiDisabledUntil;
const isEmergentAvailable = () => EMERGENT_KEY && Date.now() >= _emergentDisabledUntil;
const isGeminiAvailable = () => !!GEMINI_KEY;
const disableOpenAIFor = (ms) => { _openaiDisabledUntil = Date.now() + ms; };
const disableEmergentFor = (ms) => { _emergentDisabledUntil = Date.now() + ms; };

export const MODELS = {
  GEMINI_FLASH: 'gemini-flash-latest',
  GEMINI_PRO: 'gemini-pro-latest',
  CLAUDE: 'gpt-4o-mini',
  GPT4O: 'gpt-4o',
  GPT4O_MINI: 'gpt-4o-mini',
};

// ---------- Concurrency ----------
const MAX_CONCURRENT = 4;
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

// ---------- Gemini RPM tracker (for free tier) ----------
const GEMINI_RPM = Number(process.env.GEMINI_RPM || 15);
const _geminiTimestamps = [];
async function acquireGeminiRpm() {
  const now = Date.now();
  while (_geminiTimestamps.length && now - _geminiTimestamps[0] > 60_000) _geminiTimestamps.shift();
  if (_geminiTimestamps.length >= GEMINI_RPM) {
    const waitMs = 60_000 - (now - _geminiTimestamps[0]) + 500;
    // eslint-disable-next-line no-console
    console.warn(`[Gemini] RPM ${GEMINI_RPM} full, wait ${Math.round(waitMs / 1000)}s`);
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

// ---------- Message conversion (Gemini) ----------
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

// ---------- Provider: OpenAI (user's own key) ----------
async function callOpenAI({ messages, temperature, max_tokens, response_format }) {
  const body = {
    model: OPENAI_MODEL,
    messages,
    temperature,
    max_tokens,
  };
  if (response_format?.type === 'json_object') body.response_format = response_format;
  const res = await fetch(`${OPENAI_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${OPENAI_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    const err = new Error(`OpenAI ${res.status}: ${t.slice(0, 500)}`);
    err.status = res.status;
    err.provider = 'openai';
    throw err;
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

// ---------- Provider: Emergent proxy ----------
async function callEmergent({ messages, temperature, max_tokens, response_format }) {
  const body = {
    model: EMERGENT_MODEL,
    messages,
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
    throw err;
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
}

// ---------- Failover logic ----------
const isBudgetErr = (m) => m.includes('Budget has been exceeded') || m.includes('budget_exceeded');
const isBillingErr = (m) => m.includes('insufficient_quota') || m.includes('exceeded your current quota') || m.includes('billing');
const isRateLimitErr = (m, s) => s === 429 || m.includes('RESOURCE_EXHAUSTED') || m.includes('rate_limit') || m.includes('rate limit');
const isAuthErr = (s) => s === 401 || s === 403;
const parseRetryAfterMs = (m) => {
  const r = m.match(/retry in ([\d.]+)s/i);
  return r ? Math.ceil(parseFloat(r[1]) * 1000) + 500 : 0;
};

async function callWithFallback(spec) {
  const chain = [];
  if (isOpenAIAvailable()) chain.push('openai');
  if (isEmergentAvailable()) chain.push('emergent');
  if (isGeminiAvailable()) chain.push('gemini');
  if (chain.length === 0) throw new Error('Hiçbir LLM sağlayıcı yapılandırılmamış (OPENAI_API_KEY, EMERGENT_LLM_KEY, GEMINI_API_KEY).');

  const attempts = [];
  let lastErr;
  for (const provider of chain) {
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        if (provider === 'openai') return await callOpenAI(spec);
        if (provider === 'emergent') return await callEmergent(spec);
        return await callGeminiDirect(spec);
      } catch (e) {
        lastErr = e;
        const msg = String(e?.message || '');
        const status = e?.status || 0;
        attempts.push(`${provider}#${attempt}: ${status} ${msg.slice(0, 90)}`);

        // Auth / billing errors — permanently switch provider for this session
        if (provider === 'openai' && (isAuthErr(status) || isBillingErr(msg))) {
          disableOpenAIFor(5 * 60 * 1000);
          console.warn('[LLM] OpenAI billing/auth error, switching provider');
          break;
        }
        if (provider === 'emergent' && isBudgetErr(msg)) {
          disableEmergentFor(60 * 1000);
          console.warn('[LLM] Emergent budget exceeded, switching');
          break;
        }

        // Retryable: rate-limit, transient 5xx
        if (isRateLimitErr(msg, status) || status >= 500) {
          if (attempt === 4) break;
          let waitMs = parseRetryAfterMs(msg);
          if (!waitMs) waitMs = [1500, 4000, 10000, 20000][attempt - 1] || 20000;
          console.warn(`[LLM] ${provider} retry ${attempt}/4 in ${Math.round(waitMs / 1000)}s`);
          await new Promise((r) => setTimeout(r, waitMs));
          continue;
        }

        // Non-retryable — try next provider
        break;
      }
    }
  }
  const err = new Error(`Tüm LLM sağlayıcılar başarısız: ${attempts.join(' | ')}`);
  err.cause = lastErr;
  throw err;
}

async function throttled(spec) {
  await acquireSlot();
  try { return await callWithFallback(spec); }
  finally { releaseSlot(); }
}

// ---------- OpenAI-compatible facade ----------
export function getLLM() {
  return {
    chat: {
      completions: {
        create: async ({ model, messages, temperature = 0.7, max_tokens = 8000, response_format } = {}) => {
          const text = await throttled({ messages: messages || [], temperature, max_tokens, response_format });
          return { choices: [{ message: { role: 'assistant', content: text } }] };
        },
      },
    },
  };
}

export async function llmJSON({ system, user, model, temperature = 0.7, max_tokens = 8000 }) {
  const spec = {
    messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    temperature,
    max_tokens,
    response_format: { type: 'json_object' },
  };
  const text = await throttled(spec);
  const parsed = safeParseJSON(text);
  if (parsed !== null && parsed !== undefined) return parsed;

  // Stricter retry
  const spec2 = {
    messages: [
      { role: 'system', content: system + '\n\nCRITICAL: return ONLY valid complete JSON. No prose, no markdown, no fences.' },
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
