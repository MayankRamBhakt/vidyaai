// Optional AI backend (keeps the Anthropic API key off the phone).
// Env vars on Netlify: ANTHROPIC_API_KEY (required), APP_TOKEN (recommended), CLAUDE_MODEL (optional)
const H = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type,x-app-token',
  'Content-Type': 'application/json',
};
const PROMPTS = {
  lesson: (t, g) => `Create a 40-minute NCERT-aligned lesson plan for Class ${g} on "${t}". Include learning objectives, materials, a 5E-model sequence with timings, one low-cost hands-on activity, and a 3-question exit ticket. Keep it concise and practical.`,
  quiz: (t, g) => `Create a 10-question quiz for Class ${g} on "${t}": 6 MCQs, 2 short answer, 2 higher-order thinking questions. Give the answer key at the end.`,
  explain: (t, g) => `Explain "${t}" to a Class ${g} student in simple language with one everyday example, one analogy and a 3-line summary.`,
};
const reply = (statusCode, obj) => ({ statusCode, headers: H, body: JSON.stringify(obj) });

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: H, body: '' };
  if (process.env.APP_TOKEN && event.headers['x-app-token'] !== process.env.APP_TOKEN) return reply(401, { error: 'unauthorized' });
  let b;
  try { b = JSON.parse(event.body || '{}'); } catch { return reply(400, { error: 'bad json' }); }
  const topic = String(b.topic || '').slice(0, 120).trim();
  const grade = String(b.grade || '8').replace(/\D/g, '').slice(0, 2) || '8';
  const kind = PROMPTS[b.kind] ? b.kind : 'lesson';
  if (!topic) return reply(400, { error: 'topic required' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.CLAUDE_MODEL || 'claude-sonnet-5-5',
        max_tokens: 1200,
        system: 'You are a helpful assistant for Indian school teachers. Be accurate, NCERT-aligned and concise. Use plain text, no markdown tables.',
        messages: [{ role: 'user', content: PROMPTS[kind](topic, grade) }],
      }),
    });
    const j = await r.json();
    if (!r.ok) return reply(502, { error: j.error?.message || 'upstream error' });
    return reply(200, { text: (j.content || []).map((c) => c.text || '').join('') });
  } catch (e) { return reply(500, { error: e.message }); }
};
