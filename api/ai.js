/**
 * Focusly — Focusly AI Serverless Endpoint (/api/ai)
 *
 * Uses official @google/genai SDK with server-side GEMINI_API_KEY,
 * 3-tier intelligent complexity routing, live Gemini Developer API model discovery
 * (v1beta/models), exponential backoff for transient 429/503 errors,
 * and automatic tier fallback.
 */

const { GoogleGenAI } = require('@google/genai');

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://nbpgtppheqnlrwltqrlu.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_3Yr1Tnrx-Z1_NgWJTLnhtg_HjfwCxoI';

/* ============================================================================
   CENTRAL SERVER-SIDE MODEL CONFIGURATION (Verified Gemini Developer API)
   ============================================================================ */
const MODEL_REGISTRY = {
  tier1: {
    id: 'gemini-3.5-flash-lite',
    candidates: ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-2.5-flash-lite', 'gemini-2.0-flash-lite'],
    tier: 1,
    label: 'Simple / Economical',
    enabled: true,
    capabilities: ['text', 'code', 'fast-qa'],
    fallbackPriority: 3
  },
  tier2: {
    id: 'gemini-3.6-flash',
    candidates: ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3-flash-preview', 'gemini-2.5-flash', 'gemini-2.0-flash'],
    tier: 2,
    label: 'Medium Complexity',
    enabled: true,
    capabilities: ['text', 'code', 'reasoning', 'step-by-step'],
    fallbackPriority: 2
  },
  tier3: {
    id: 'gemini-3.8-flash',
    candidates: ['gemini-3.8-flash', 'gemini-3.1-pro', 'gemini-3-pro', 'gemini-2.5-pro'],
    tier: 3,
    label: 'Complex / Advanced Reasoning',
    enabled: true,
    capabilities: ['text', 'code', 'deep-reasoning', 'debugging', 'architecture'],
    fallbackPriority: 1
  }
};

const SYSTEM_PROMPT = [
  'You are Focusly AI, the context-aware study tutor inside the Focusly learning platform.',
  'You help learners master DSA with Java and Flutter/Dart app development.',
  'Rules:',
  '- Be concise, accurate, structured, and encouraging. Use markdown headings, bullet points, and fenced code blocks.',
  '- Ground every answer in the CONTEXT object sent by Focusly (current track, module, topic, theory excerpt, or problem).',
  '- Never fabricate YouTube video IDs, timestamps, URLs, or external problem links.',
  '- For DSA Learning Room questions: prefer giving intuition, hints, edge cases, and time/space complexity FIRST; do NOT dump the complete solution code unless the student explicitly asks for the full solution.',
  '- For Flutter Theory / Learning Room questions: explain Dart/Flutter concepts clearly, walk through code line-by-line when asked, and connect to official Dart/Flutter best practices.',
  '- Never claim to watch or understand raw video frames if only metadata/title/segment info is provided.'
].join('\n');

/* ============================================================================
   LIVE MODEL DISCOVERY CACHE (via Gemini Developer API v1beta/models)
   ============================================================================ */
let discoveredCache = { at: 0, models: null };
const DISCOVERY_TTL_MS = 10 * 60 * 1000;

async function discoverAvailableModels(apiKey, forceRefresh) {
  if (!forceRefresh && discoveredCache.models && (Date.now() - discoveredCache.at) < DISCOVERY_TTL_MS) {
    return discoveredCache.models;
  }
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(apiKey));
    if (!r.ok) return null;
    const data = await r.json().catch(() => null);
    if (!data || !Array.isArray(data.models)) return null;
    const valid = data.models
      .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.indexOf('generateContent') >= 0)
      .map(m => String(m.name || '').replace(/^models\//, ''))
      .filter(Boolean);
    discoveredCache = { at: Date.now(), models: new Set(valid) };
    return discoveredCache.models;
  } catch (_) {
    return null;
  }
}

/* ============================================================================
   DETERMINISTIC COMPLEXITY CLASSIFIER (Zero extra API calls)
   ============================================================================ */
function classifyComplexity(message) {
  const msg = String(message || '').trim();
  const lower = msg.toLowerCase();
  const codeLines = (msg.match(/\n/g) || []).length + 1;
  const hasFencedCode = /```/.test(msg);
  const codeLen = hasFencedCode ? (msg.match(/```[\s\S]*?```/g) || []).join('').length : 0;

  const tier3Signals = [
    /\b(debug|stack\s*trace|exception|memory\s*leak|deadlock|race\s*condition|synchroniz|concurrent|isolate|rebuild\s*loop|overflowed)\b/i,
    /\b(architect|trade-?off|compare\s+multiple|scalab|optimi[zs]e|time\s+and\s+space|dp\s+transition|state\s+machine|edge\s*cases?)\b/i,
    /\b(why\s+does\s+this\s+fail|fix\s+this\s+bug|refactor\s+this|analyze\s+this\s+algorithm)\b/i
  ];
  const isLargeCode = codeLines >= 14 || codeLen >= 420;
  const multiStepCue = (lower.match(/\b(and|also|then|plus|with)\b/g) || []).length >= 3 && msg.length > 140;

  if (isLargeCode || tier3Signals.some(rx => rx.test(lower)) || multiStepCue) {
    return { tier: 3, reason: isLargeCode ? 'large-code' : 'complex-reasoning-or-debug' };
  }

  const tier1Signals = [
    /^(what\s+is|define|explain\s+a|meaning\s+of|syntax\s+of|give\s+a\s+basic\s+example|explain\s+this\s+keyword)\b/i,
    /\b(what\s+does\s+\w+\s+mean|short\s+summary|one\s+line|quick\s+recap)\b/i
  ];
  const hasComparison = /\b(difference\s+between|vs\.?|versus|compare|step\s+by\s+step|line\s+by\s+line|how\s+does\s+.*\s+work)\b/i.test(lower);

  if (!hasFencedCode && !hasComparison && msg.length <= 110 && (tier1Signals.some(rx => rx.test(lower)) || msg.split(/\s+/).length <= 12)) {
    return { tier: 1, reason: 'simple-definition-or-syntax' };
  }

  return { tier: 2, reason: hasComparison ? 'comparison-or-walkthrough' : 'medium-conceptual' };
}

function getFallbackChain(startTier, availableSet) {
  const tiers = [MODEL_REGISTRY.tier3, MODEL_REGISTRY.tier2, MODEL_REGISTRY.tier1]
    .filter(m => m && m.enabled && m.tier <= startTier)
    .sort((a, b) => b.tier - a.tier);

  const chain = [];
  const seen = new Set();

  tiers.forEach(t => {
    const candidates = Array.isArray(t.candidates) && t.candidates.length ? t.candidates : [t.id];
    candidates.forEach(id => {
      if (seen.has(id)) return;
      if (availableSet && availableSet.size > 0 && !availableSet.has(id)) return;
      seen.add(id);
      chain.push({ id, tier: t.tier, label: t.label });
    });
  });

  // If availableSet filtered everything out, pick best discovered flash/pro models dynamically
  if (!chain.length && availableSet && availableSet.size > 0) {
    const allDisc = Array.from(availableSet).filter(id => /^gemini-/i.test(id) && !/embedding|imagen|veo|tts|audio|live|aqa/i.test(id));
    allDisc.slice(0, 3).forEach(id => {
      chain.push({ id, tier: startTier, label: MODEL_REGISTRY['tier' + startTier].label });
    });
  }

  if (!chain.length) {
    tiers.forEach(t => {
      chain.push({ id: t.id, tier: t.tier, label: t.label });
    });
  }

  return chain;
}

/* ============================================================================
   RATE LIMITING, AUTH & HELPERS
   ============================================================================ */
const buckets = new Map();

function rateLimit(keyId, limit) {
  const win = Math.floor(Date.now() / 60000);
  const key = (keyId || 'anon') + ':' + win;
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

async function verifySupabaseUser(req) {
  const auth = req.headers && req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;
  try {
    const r = await fetch(SUPABASE_URL + '/auth/v1/user', {
      headers: { Authorization: 'Bearer ' + token, apikey: SUPABASE_ANON_KEY }
    });
    if (!r.ok) return null;
    const u = await r.json().catch(() => null);
    return u && u.id ? u.id : null;
  } catch (_) {
    return null;
  }
}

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
    .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content.slice(0, 1500) }] }));
}

function extractGeminiText(response) {
  if (!response) return '';
  try {
    if (typeof response.text === 'string' && response.text.trim()) {
      return response.text.trim();
    }
  } catch (_) {}
  const parts = response.candidates &&
    response.candidates[0] &&
    response.candidates[0].content &&
    response.candidates[0].content.parts;
  if (Array.isArray(parts)) {
    return parts.map(p => (p && typeof p.text === 'string' ? p.text : '')).join('').trim();
  }
  return '';
}

function classifyGeminiError(err) {
  const msg = String((err && err.message) || '');
  const lower = msg.toLowerCase();
  const status = Number(err && (err.status || err.code || err.statusCode)) || 0;

  if (status === 504 || /timeout/i.test(lower)) {
    return { code: 'timeout', httpStatus: 504, retryable: true, backoff: true, userMessage: 'Focusly AI timed out waiting for a response. Please retry.' };
  }
  if (status === 401 || status === 403 || /api[_\s]?key.*invalid|permission[_\s]?denied|unauthorized|forbidden/.test(lower)) {
    return { code: 'invalid_api_key', httpStatus: 403, retryable: false, backoff: false, userMessage: 'Focusly AI authentication failed on the server. Please verify GEMINI_API_KEY in Vercel.' };
  }
  if (status === 404 || /model.*not\s*found|not\s*supported\s*for\s*generatecontent/i.test(lower)) {
    return { code: 'model_not_found', httpStatus: 404, retryable: true, backoff: false, userMessage: 'The selected Gemini model is unavailable; fallback failed.' };
  }
  if (status === 429 || /quota|rate\s*limit|resource_exhausted/.test(lower)) {
    return { code: 'quota_exceeded', httpStatus: 429, retryable: true, backoff: true, userMessage: 'Focusly AI rate limit or quota reached. Please wait a moment and retry.' };
  }
  if (status === 400 || /invalid\s*argument|bad\s*request/.test(lower)) {
    return { code: 'bad_request', httpStatus: 400, retryable: false, backoff: false, userMessage: 'Your question could not be processed. Please rephrase and try again.' };
  }
  if (status >= 500 || /unavailable|overloaded|internal/.test(lower)) {
    return { code: 'provider_unavailable', httpStatus: 503, retryable: true, backoff: true, userMessage: 'Gemini service is temporarily overloaded. Please retry shortly.' };
  }
  return { code: 'provider_error', httpStatus: 502, retryable: true, backoff: false, userMessage: 'Focusly AI could not complete that request. Please retry.' };
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function generateWithTimeout(ai, modelId, params, timeoutMs) {
  return Promise.race([
    ai.models.generateContent(Object.assign({ model: modelId }, params)),
    new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error('Gemini request timeout'), { status: 504 })), timeoutMs))
  ]);
}

/* ============================================================================
   HANDLER
   ============================================================================ */
async function handler(req, res) {
  const geminiKey = process.env.GEMINI_API_KEY;

  if (req.method === 'GET') {
    if (!geminiKey) return json(res, 503, { ok: false, hasGeminiKey: false });
    const avail = await discoverAvailableModels(geminiKey, true);
    const tierModels = {
      tier1: getFallbackChain(1, avail).map(m => m.id),
      tier2: getFallbackChain(2, avail).map(m => m.id),
      tier3: getFallbackChain(3, avail).map(m => m.id)
    };
    return json(res, 200, {
      ok: true,
      hasGeminiKey: true,
      discoveredCount: avail ? avail.size : 0,
      tierModels
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { error: 'Method not allowed' });
  }

  if (!geminiKey) {
    return json(res, 503, {
      error: 'Focusly AI is not configured on this server (missing GEMINI_API_KEY).',
      code: 'missing_api_key'
    });
  }

  const userId = await verifySupabaseUser(req);
  const rateKey = userId ? ('u:' + userId) : ('ip:' + clientIp(req));
  const limit = Number(process.env.AI_RATE_LIMIT_PER_MIN) || 15;
  if (!rateLimit(rateKey, limit)) {
    return json(res, 429, { error: 'Rate limit reached. Please wait a minute before asking again.', code: 'rate_limited' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = null; }
  }
  if (!body || typeof body.message !== 'string') {
    return json(res, 400, { error: 'A "message" string is required.', code: 'bad_request' });
  }

  const message = body.message.trim().slice(0, 2000);
  if (!message) return json(res, 400, { error: 'Message cannot be empty.', code: 'bad_request' });

  const contextStr = typeof body.context === 'string'
    ? body.context.slice(0, 2200)
    : (body.context && typeof body.context === 'object' ? JSON.stringify(body.context).slice(0, 2200) : '');

  const classification = classifyComplexity(message);
  const availableSet = await discoverAvailableModels(geminiKey, false);
  const chain = getFallbackChain(classification.tier, availableSet);
  const ai = new GoogleGenAI({ apiKey: geminiKey });

  const contents = [
    ...trimHistory(body.history),
    { role: 'user', parts: [{ text: message }] }
  ];

  const startedAt = Date.now();
  let lastErr = null;

  for (let i = 0; i < chain.length; i++) {
    const candidate = chain[i];
    const maxTransientAttempts = 2;

    for (let attempt = 0; attempt < maxTransientAttempts; attempt++) {
      try {
        const response = await generateWithTimeout(ai, candidate.id, {
          contents,
          config: {
            systemInstruction: SYSTEM_PROMPT + (contextStr ? '\n\nCONTEXT:\n' + contextStr : ''),
            maxOutputTokens: 900,
            temperature: 0.35
          }
        }, 18000);

        const text = extractGeminiText(response);
        if (!text) throw Object.assign(new Error('Empty response from Gemini'), { status: 502 });

        const usage = (response && response.usageMetadata) || {};
        const latencyMs = Date.now() - startedAt;
        console.info('[focusly:ai:metric]', JSON.stringify({
          tier: candidate.tier,
          requestedTier: classification.tier,
          model: candidate.id,
          fallbackUsed: i > 0,
          latencyMs,
          promptTokens: usage.promptTokenCount || null,
          outputTokens: usage.candidatesTokenCount || null,
          status: 200
        }));

        return json(res, 200, {
          reply: text.slice(0, 8000),
          meta: {
            tier: candidate.tier,
            tierLabel: candidate.label,
            model: candidate.id,
            fallbackUsed: i > 0,
            latencyMs
          }
        });
      } catch (err) {
        lastErr = err;
        const classified = classifyGeminiError(err);
        console.warn('[focusly:ai:fallback]', JSON.stringify({
          model: candidate.id,
          tier: candidate.tier,
          attempt: attempt + 1,
          code: classified.code,
          retryable: classified.retryable,
          status: classified.httpStatus
        }));

        if (classified.backoff && attempt + 1 < maxTransientAttempts) {
          await sleep(350 * Math.pow(2, attempt));
          continue;
        }
        if (!classified.retryable) {
          return json(res, classified.httpStatus, { error: classified.userMessage, code: classified.code });
        }
        break; // Move to next model in fallback chain
      }
    }
  }

  const latencyMs = Date.now() - startedAt;
  const finalErr = classifyGeminiError(lastErr);
  console.warn('[focusly:ai:metric]', JSON.stringify({
    requestedTier: classification.tier,
    code: finalErr.code,
    latencyMs,
    status: finalErr.httpStatus
  }));

  return json(res, finalErr.httpStatus, { error: finalErr.userMessage, code: finalErr.code });
}

handler.MODEL_REGISTRY = MODEL_REGISTRY;
handler.classifyComplexity = classifyComplexity;
handler.getFallbackChain = getFallbackChain;
handler.classifyGeminiError = classifyGeminiError;
handler.extractGeminiText = extractGeminiText;
handler.discoverAvailableModels = discoverAvailableModels;
module.exports = handler;
