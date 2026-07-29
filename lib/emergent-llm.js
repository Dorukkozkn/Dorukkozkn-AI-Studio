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

export async function llmJSON({ system, user, model = 'gpt-4o', temperature = 0.7, max_tokens = 4000 }) {
  const client = getLLM();
  const res = await client.chat.completions.create({
    model,
    temperature,
    max_tokens,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  });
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

export async function llmChat({ system, messages, model = 'gpt-4o', temperature = 0.7 }) {
  const client = getLLM();
  const res = await client.chat.completions.create({
    model,
    temperature,
    messages: [{ role: 'system', content: system }, ...messages],
  });
  return res.choices?.[0]?.message?.content || '';
}
