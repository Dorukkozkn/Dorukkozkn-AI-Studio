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

// Model shortcuts. Default: gemini/gemini-2.5-flash — cheapest + smartest via Emergent Universal Key.
export const MODELS = {
  DEFAULT: 'gemini/gemini-2.5-flash',
  VISION: 'gemini/gemini-2.5-flash',
  CLAUDE: 'claude-sonnet-4-5-20250929',
  GPT4O: 'gpt-4o',
  GPT4O_MINI: 'gpt-4o-mini',
};

// ---- Concurrency limiter (prevents Emergent proxy 429 concurrent_request_limit) ----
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

// ---- Retry with exponential backoff on 429 / transient errors ----
// CRITICAL: slot is RELEASED before backoff sleep and reacquired on retry,
// so queued requests are not blocked by a sleeping request.
function isRetryableError(e) {
  const status = e?.status || e?.response?.status;
  const errStr = typeof e?.error === 'string' ? e.error : (e?.error?.code || '');
  const code = errStr || e?.code || '';
  const msg = String(e?.message || '');
  const retryable =
    status === 429 ||
    status === 502 || status === 503 || status === 504 ||
    code === 'concurrent_request_limit' ||
    code === 'rate_limit_exceeded' ||
    msg.includes('concurrent_request_limit') ||
    msg.includes('rate limit') ||
    msg.includes('429');
  return { retryable, code, status };
}

async function throttledCall(fn, { maxAttempts = 4 } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await acquireSlot();
    let result;
    try {
      result = await fn();
    } catch (e) {
      releaseSlot(); // release immediately so other queued requests can proceed
      lastErr = e;
      const { retryable, code, status } = isRetryableError(e);
      if (!retryable || attempt === maxAttempts) throw e;
      const base = [1000, 2500, 5000, 8000][attempt - 1] || 8000;
      const jitter = Math.floor(Math.random() * 500);
      // eslint-disable-next-line no-console
      console.warn(`[LLM] retry ${attempt}/${maxAttempts} after ${base}ms (${code || status || 'err'})`);
      // Sleep WITHOUT holding the slot; loop reacquires on next iteration
      await new Promise((r) => setTimeout(r, base + jitter));
      continue;
    }
    releaseSlot();
    return result;
  }
  throw lastErr;
}

export async function llmJSON({ system, user, model = MODELS.DEFAULT, temperature = 0.7, max_tokens = 4000 }) {
  const client = getLLM();
  const params = {
    model,
    temperature,
    max_tokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user + '\n\nÇok önemli: SADECE geçerli JSON döndür. Prose, açıklama, markdown YOK. Cevabın { ile başlayıp } ile bitmeli.' },
    ],
  };
  // response_format json_object works via proxy for OpenAI and Gemini models
  if (!String(model).startsWith('claude')) params.response_format = { type: 'json_object' };

  const res = await throttledCall(() => client.chat.completions.create(params));
  const text = res.choices?.[0]?.message?.content || '{}';
  return safeParseJSON(text);
}

// Robust JSON parsing: strips markdown fences, repairs truncated/malformed JSON
// (fixes "Unterminated string in JSON at position N" errors)
export function safeParseJSON(raw) {
  let text = String(raw || '').trim();
  // strip markdown code fences
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  try { return JSON.parse(text); } catch {}
  try { return JSON.parse(jsonrepair(text)); } catch {}
  const m = text.match(/\{[\s\S]*\}/) || text.match(/\[[\s\S]*\]/);
  if (m) {
    try { return JSON.parse(m[0]); } catch {}
    try { return JSON.parse(jsonrepair(m[0])); } catch {}
  }
  // last resort: repair from first opening brace to end (handles truncation)
  const start = text.search(/[{[]/);
  if (start >= 0) {
    try { return JSON.parse(jsonrepair(text.slice(start))); } catch {}
  }
  throw new Error('Model did not return valid JSON');
}

export async function llmChat({ system, messages, model = MODELS.DEFAULT, temperature = 0.7 }) {
  const client = getLLM();
  const res = await throttledCall(() => client.chat.completions.create({
    model,
    temperature,
    messages: [{ role: 'system', content: system }, ...messages],
  }));
  return res.choices?.[0]?.message?.content || '';
}
