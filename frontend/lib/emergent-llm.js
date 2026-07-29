import OpenAI from 'openai';
import { jsonrepair } from 'jsonrepair';

let _client;
export function getLLM() {
  if (!_client) {
    _client = new OpenAI({
      apiKey: process.env.EMERGENT_LLM_KEY,
      baseURL: process.env.EMERGENT_LLM_BASE_URL || 'https://integrations.emergentagent.com/llm',
    });
  }
  return _client;
}

// Emergent proxy requires "gemini/" prefix for Gemini models.
export const MODELS = {
  GEMINI_FLASH: 'gemini/gemini-2.5-flash',
  GEMINI_PRO: 'gemini/gemini-2.5-pro',
  CLAUDE: 'claude-sonnet-4-5',
  GPT4O: 'gpt-4.1',
  GPT4O_MINI: 'gpt-5-mini',
};

const DEFAULT_MODEL = 'gemini/gemini-2.5-flash';

// ---- Concurrency limiter (prevents Emergent proxy 429 concurrent_request_limit) ----
const MAX_CONCURRENT = 1;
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

// ---- Retry on 429 / transient errors ----
async function callWithRetry(fn, { maxAttempts = 6 } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e;
      const status = e?.status || e?.response?.status;
      const errStr = typeof e?.error === 'string' ? e.error : (e?.error?.code || '');
      const code = errStr || e?.code || '';
      const msg = String(e?.message || '');
      const isRetryable =
        status === 429 ||
        status === 502 || status === 503 || status === 504 ||
        code === 'concurrent_request_limit' ||
        code === 'rate_limit_exceeded' ||
        msg.includes('concurrent_request_limit') ||
        msg.includes('rate limit') ||
        msg.includes('429');
      if (!isRetryable || attempt === maxAttempts) throw e;
      const base = [1500, 3000, 6000, 10000, 15000, 20000][attempt - 1] || 20000;
      const jitter = Math.floor(Math.random() * 800);
      await new Promise((r) => setTimeout(r, base + jitter));
      // eslint-disable-next-line no-console
      console.warn(`[LLM] retry ${attempt}/${maxAttempts} after ${base}ms (${code || status || 'err'})`);
    }
  }
  throw lastErr;
}

async function throttledCall(fn) {
  await acquireSlot();
  try {
    return await callWithRetry(fn);
  } finally {
    releaseSlot();
  }
}

/**
 * Very robust JSON extraction & repair.
 * Handles: markdown fences, prose prefix/suffix, truncated arrays/objects,
 * trailing commas, missing quotes.
 */
export function safeParseJSON(raw) {
  if (raw == null) return null;
  let text = String(raw).trim();
  if (!text) return null;

  // 1) Try direct parse
  try { return JSON.parse(text); } catch {}

  // 2) Strip markdown code fences
  let cleaned = text.replace(/```(?:json|JSON)?\s*/g, '').replace(/```\s*/g, '').trim();
  try { return JSON.parse(cleaned); } catch {}

  // 3) Extract the biggest {...} or [...] block from the text
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  let startIdx = -1;
  let openChar = '{', closeChar = '}';
  if (firstBrace === -1 && firstBracket === -1) return null;
  if (firstBrace === -1) { startIdx = firstBracket; openChar = '['; closeChar = ']'; }
  else if (firstBracket === -1) { startIdx = firstBrace; }
  else if (firstBracket < firstBrace) { startIdx = firstBracket; openChar = '['; closeChar = ']'; }
  else { startIdx = firstBrace; }

  let candidate = cleaned.slice(startIdx);
  // Trim trailing prose after the last matching close brace/bracket if we can find it
  const lastClose = Math.max(candidate.lastIndexOf('}'), candidate.lastIndexOf(']'));
  if (lastClose > 0) candidate = candidate.slice(0, lastClose + 1);

  try { return JSON.parse(candidate); } catch {}

  // 4) Attempt jsonrepair — handles truncated arrays, trailing commas, unquoted keys, etc.
  try {
    const repaired = jsonrepair(candidate);
    return JSON.parse(repaired);
  } catch {}

  // 5) Last resort: try jsonrepair on original cleaned text
  try {
    const repaired = jsonrepair(cleaned);
    return JSON.parse(repaired);
  } catch {}

  return null;
}

export async function llmJSON({ system, user, model = DEFAULT_MODEL, temperature = 0.7, max_tokens = 8000 }) {
  const client = getLLM();
  const mName = String(model);
  const isGemini = mName.startsWith('gemini') || mName.includes('gemini');
  const isClaude = mName.startsWith('claude') || mName.includes('claude');
  const isOpenAI = mName.startsWith('gpt') || mName.startsWith('o');
  const strictJsonHint = '\n\nÇok önemli: SADECE geçerli JSON döndür. Prose/açıklama/markdown/code fences YOK. Cevap tek bir { ile başlamalı ve } ile bitmeli. Yanıtın hiçbir yerinde ```json veya ``` OLMASIN. Kaçış karakterlerini doğru kullan (\\n, \\", \\\\). Cevabı asla yarım bırakma; içeriği kısaltman gerekiyorsa dizi eleman sayısını azalt ama JSON kapatmayı unutma.';
  const params = {
    model,
    temperature,
    max_tokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user + ((isClaude || isGemini) ? strictJsonHint : '') },
    ],
  };
  if (isOpenAI) params.response_format = { type: 'json_object' };

  const res = await throttledCall(() => client.chat.completions.create(params));
  const text = res.choices?.[0]?.message?.content || '';
  const parsed = safeParseJSON(text);
  if (parsed !== null && parsed !== undefined) return parsed;

  // As a final fallback, retry once with a stricter, smaller prompt
  console.warn('[LLM] JSON parse failed on first attempt, retrying with reinforced prompt');
  const retryParams = {
    ...params,
    temperature: Math.max(0.2, temperature - 0.3),
    messages: [
      { role: 'system', content: system + '\n\nÇOK ÖNEMLİ: Sadece geçerli, tamamlanmış JSON döndür.' },
      { role: 'user', content: user + '\n\nSadece tam ve geçerli JSON döndür. Uzunluk sınırına dikkat, dizi eleman sayısını mecbursan azalt ama JSON kapatmayı unutma.' },
    ],
  };
  const res2 = await throttledCall(() => client.chat.completions.create(retryParams));
  const text2 = res2.choices?.[0]?.message?.content || '';
  const parsed2 = safeParseJSON(text2);
  if (parsed2 !== null && parsed2 !== undefined) return parsed2;

  throw new Error('Model did not return valid JSON after retry');
}

export async function llmChat({ system, messages, model = DEFAULT_MODEL, temperature = 0.7 }) {
  const client = getLLM();
  const res = await throttledCall(() => client.chat.completions.create({
    model,
    temperature,
    messages: [{ role: 'system', content: system }, ...messages],
  }));
  return res.choices?.[0]?.message?.content || '';
}
