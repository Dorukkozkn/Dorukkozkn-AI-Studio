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

// Model shortcuts. Claude Sonnet 4.5 for high-quality creative + Instagram content.
export const MODELS = {
  CLAUDE: 'claude-sonnet-4-5-20250929',
  GPT4O: 'gpt-4o',
  GPT4O_MINI: 'gpt-4o-mini',
};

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

export async function llmJSON({ system, user, model = 'claude-sonnet-4-5-20250929', temperature = 0.7, max_tokens = 4000 }) {
  const client = getLLM();
  const isClaude = String(model).startsWith('claude');
  const params = {
    model,
    temperature,
    max_tokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user + (isClaude ? '\n\nÇok önemli: SADECE geçerli JSON döndür. Prose, açıklama, markdown YOK. Cevabın { ile başlayıp } ile bitmeli.' : '') },
    ],
  };
  // response_format json_object is only reliably supported by OpenAI/gpt models
  if (!isClaude) params.response_format = { type: 'json_object' };

  const res = await throttledCall(() => client.chat.completions.create(params));
  const text = res.choices?.[0]?.message?.content || '{}';
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]);
    throw new Error('Model did not return valid JSON');
  }
}

export async function llmChat({ system, messages, model = 'claude-sonnet-4-5-20250929', temperature = 0.7 }) {
  const client = getLLM();
  const res = await throttledCall(() => client.chat.completions.create({
    model,
    temperature,
    messages: [{ role: 'system', content: system }, ...messages],
  }));
  return res.choices?.[0]?.message?.content || '';
}
