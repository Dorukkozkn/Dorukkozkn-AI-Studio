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

  const res = await client.chat.completions.create(params);
  const text = res.choices?.[0]?.message?.content || '{}';
  try {
    return JSON.parse(text);
  } catch {
    // best-effort extraction
    const m = text.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]);
    throw new Error('Model did not return valid JSON');
  }
}

export async function llmChat({ system, messages, model = 'claude-sonnet-4-5-20250929', temperature = 0.7 }) {
  const client = getLLM();
  const res = await client.chat.completions.create({
    model,
    temperature,
    messages: [{ role: 'system', content: system }, ...messages],
  });
  return res.choices?.[0]?.message?.content || '';
}
