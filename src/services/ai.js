import { AI_ENDPOINT, AI_TOKEN } from '../config';

export function offlineAnswer({ topic, grade, kind }) {
  const t = topic.trim() || 'the topic';
  const note = '\n\n(Offline template mode. Add the AI endpoint to get topic-specific, NCERT-aligned content.)';
  if (kind === 'quiz') return `QUIZ: ${t} (Class ${grade})\n\n1. Define ${t} in one line.\n2. Give two real-life examples of ${t}.\n3. Draw and label a diagram related to ${t}.\n4. State one cause and one effect linked to ${t}.\n5. HOTS: How can ${t} help solve a problem in your village or school?${note}`;
  if (kind === 'explain') return `SIMPLE EXPLANATION: ${t} (Class ${grade})\n\n- Start with a daily-life example students already know.\n- Introduce the key term for ${t} and its definition.\n- Show one picture or demonstration.\n- Ask students to explain it back in their own words.${note}`;
  return `LESSON PLAN: ${t} (Class ${grade}, 40 min)\n\nObjectives: students can define ${t}, give examples and apply it.\n\nEngage (5 min): a question or object related to ${t}.\nExplore (10 min): small-group activity.\nExplain (10 min): teacher explains key ideas with a diagram.\nElaborate (10 min): apply ${t} to a local problem.\nEvaluate (5 min): 3-question exit ticket.${note}`;
}

export async function askAI({ topic, grade, kind }) {
  if (!AI_ENDPOINT) return { text: offlineAnswer({ topic, grade, kind }), mode: 'offline' };
  const r = await fetch(AI_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-app-token': AI_TOKEN },
    body: JSON.stringify({ topic, grade, kind }),
  });
  if (!r.ok) throw new Error('AI server error ' + r.status);
  const j = await r.json();
  return { text: j.text, mode: 'cloud' };
}
