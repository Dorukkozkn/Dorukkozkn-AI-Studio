import OpenAI from 'openai';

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

// Model shortcuts. Gemini 2.5 Flash for high-quality creative + Instagram content.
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

// ---- Retry with exponential backoff on 429 / transient errors ----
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
      // Exponential backoff with jitter: 1.5s, 3s, 6s, 10s, 15s, 20s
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

export async function llmJSON({ system, user, model = DEFAULT_MODEL, temperature = 0.7, max_tokens = 4000 }) {
  const client = getLLM();
  const m = String(model);
  const isGemini = m.startsWith('gemini') || m.includes('gemini');
  const isClaude = m.startsWith('claude') || m.includes('claude');
  const isOpenAI = m.startsWith('gpt') || m.startsWith('o');
  const strictJsonHint = '\n\nÇok önemli: SADECE geçerli JSON döndür. Prose, açıklama, markdown, code fences YOK. Cevabın tek bir { ile başlayıp } ile bitmeli.';
  const params = {
    model,
    temperature,
    max_tokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user + ((isClaude || isGemini) ? strictJsonHint : '') },
    ],
  };
  // response_format json_object is only reliably supported by OpenAI/gpt models
  if (isOpenAI) params.response_format = { type: 'json_object' };

  const res = await throttledCall(() => client.chat.completions.create(params));
  const text = res.choices?.[0]?.message?.content || '{}';
  try {
    return JSON.parse(text);
  } catch {
    // Strip markdown fences if any
    const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    try { return JSON.parse(cleaned); } catch {}
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Model did not return valid JSON');
  }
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
