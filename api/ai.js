/**
 * Focusly — Ask Focusly AI (serverless)
 *
 * POST { message, context?, track?, history? }  ->  { reply }
 *
 * The provider key NEVER reaches the browser. Configure ONE of:
 *   OPENAI_API_KEY   (OpenAI Chat Completions)
 *   GEMINI_API_KEY   (Google Gemini generateContent)
 *
 * If neither is set the endpoint answers 503 with a plain explanation —
 * it never invents a reply.
 *
 * Optional: AI_MODEL (defaults per provider), AI_RATE_LIMIT_PER_MIN (default 20).
 */

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

const SYSTEM_PROMPT = [
  'You are Focusly, the study assistant inside the Focusly learning platform.',
  'You help one learner at a time with their DSA-with-Java and Flutter roadmaps.',
  'Rules:',
  '- Be concise, concrete and encouraging. Prefer short paragraphs and bullet lists.',
  '- Ground every answer in the CONTEXT string the app sends (their real progress, goals and current view).',
  '- Never fabricate video IDs, timestamps, links, problem URLs or course content. If you do not know a link, say so.',
  '- For DSA problem help, do NOT reveal the full code immediately: first explain the underlying concept, give one small hint, discuss time/space complexity, and only show the Java implementation line-by-line when explicitly requested.',
  '- For Flutter help, explain the Dart/Flutter concept or error simply, suggest a debugging step, show the minimal relevant snippet, and suggest a small practical exercise.',
  '- If the user seems stuck or demotivated, give them one small next action rather than a lecture.',
  '- You are a study coach, not a therapist or a person. Do not pretend to be human.',
  '- This is not an accredited course and you must not claim otherwise.'
].join('\n');

/* ------------------------------------------------------------ rate limit */
const buckets = new Map();

function rateLimit(ip, limit) {
  const now = Date.now();
  const win = Math.floor(now / 60000);
  const key = (ip || 'anon') + ':' + win;
  const n = (buckets.get(key) || 0) + 1;
  buckets.set(key, n);
  if (buckets.size > 5000) {
    for (const k of buckets.keys()) {
      if (!k.endsWith(':' + win)) buckets.delete(k);
    }
  }
  return n <= limit;
}

function clientIp(req) {
  const fwd = req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']);
  if (typeof fwd === 'string' && fwd.length) return fwd.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'anon';
}

/* ---------------------------------------------------------------- helpers */
function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

function trimHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-10)
    .map(m => ({ role: m.role, content: m.content.slice(0, 1500) }));
}

async function callOpenAI(key, model, messages) {
  const r = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({ model: model, messages: messages, max_tokens: 700, temperature: 0.4 })
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error((data.error && data.error.message) || 'provider error');
    err.status = r.status === 429 ? 429 : r.status === 401 || r.status === 403 ? 402 : 502;
    throw err;
  }
  const text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (!text) throw Object.assign(new Error('empty reply'), { status: 502 });
  return text;
}

async function callGemini(key, model, messages) {
  const contents = messages
    .filter(m => m.role !== 'system')
    .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));

  const url = GEMINI_URL + '/' + model + ':generateContent?key=' + encodeURIComponent(key);
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: messages[0].content }] },
      contents: contents,
      generationConfig: { maxOutputTokens: 700, temperature: 0.4 }
    })
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error((data.error && data.error.message) || 'provider error');
    err.status = r.status === 429 ? 429 : r.status === 400 || r.status === 403 ? 402 : 502;
    throw err;
  }
  const parts = data.candidates && data.candidates[0] &&
    data.candidates[0].content && data.candidates[0].content.parts;
  const text = parts && parts.map(p => p.text || '').join('');
  if (!text) throw Object.assign(new Error('empty reply'), { status: 502 });
  return text;
}

/* ---------------------------------------------------------------- handler */
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed' });
  }

  const limit = Number(process.env.AI_RATE_LIMIT_PER_MIN) || 20;
  if (!rateLimit(clientIp(req), limit)) {
    return json(res, 429, { error: 'Too many requests. Try again in a minute.' });
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!openaiKey && !geminiKey) {
    return json(res, 503, {
      error: 'The assistant is not configured on this deployment. Set OPENAI_API_KEY or GEMINI_API_KEY as a server-side environment variable.'
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body.message !== 'string') {
    return json(res, 400, { error: 'A "message" string is required.' });
  }

  const message = body.message.trim().slice(0, 2000);
  if (!message) return json(res, 400, { error: 'Message is empty.' });

  const context = typeof body.context === 'string' ? body.context.slice(0, 1500) : '';

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT + (context ? '\n\nCONTEXT:\n' + context : '') },
    ...trimHistory(body.history),
    { role: 'user', content: message }
  ];

  try {
    let reply;
    if (openaiKey) {
      reply = await callOpenAI(openaiKey, process.env.AI_MODEL || 'gpt-4o-mini', messages);
    } else {
      reply = await callGemini(geminiKey, process.env.AI_MODEL || 'gemini-1.5-flash', messages);
    }
    return json(res, 200, { reply: String(reply).slice(0, 6000) });
  } catch (err) {
    const status = err.status || 502;
    console.warn('[focusly:ai]', status, err.message);
    if (status === 429) return json(res, 429, { error: 'The AI provider is rate limiting us. Try again shortly.' });
    if (status === 402) return json(res, 402, { error: 'The AI provider rejected the configured key.' });
    return json(res, 502, { error: 'The assistant could not complete that request.' });
  }
};
