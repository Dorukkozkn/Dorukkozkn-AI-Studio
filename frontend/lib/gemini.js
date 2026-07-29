// Gemini helper — YouTube video native analysis
const BASE = 'https://generativelanguage.googleapis.com/v1beta';

export async function geminiAnalyzeYouTube({ videoUrl, prompt, model, temperature = 0.7 }) {
  const key = process.env.GEMINI_API_KEY;
  const m = model || process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const res = await fetch(`${BASE}/models/${m}:generateContent?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { file_data: { file_uri: videoUrl } },
          { text: prompt },
        ],
      }],
      generationConfig: { temperature, responseMimeType: 'application/json' },
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  const text = data.candidates?.[0]?.content?.parts?.map(p => p.text).filter(Boolean).join('') || '{}';
  try { return JSON.parse(text); } catch {
    const m2 = text.match(/\{[\s\S]*\}/); if (m2) return JSON.parse(m2[0]);
    throw new Error('Gemini geçerli JSON döndürmedi');
  }
}

export async function geminiText({ prompt, model, temperature = 0.7 }) {
  const key = process.env.GEMINI_API_KEY;
  const m = model || process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const res = await fetch(`${BASE}/models/${m}:generateContent?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature },
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}
