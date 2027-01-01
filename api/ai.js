/**
 * Focusly — Focusly AI Serverless Endpoint (/api/ai)
 *
 * Uses official @google/genai SDK with server-side GEMINI_API_KEY,
 * 3-tier intelligent complexity routing, automatic quota/error fallback,
 * Supabase JWT verification, per-user/IP rate limiting, and operational metrics.
 */

const { GoogleGenAI } = require('@google/genai');

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://nbpgtppheqnlrwltqrlu.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_3Yr1Tnrx-Z1_NgWJTLnhtg_HjfwCxoI';

/* ============================================================================
   CENTRAL SERVER-SIDE MODEL CONFIGURATION (Verified Gemini 2.5 Family)
   ============================================================================ */
const MODEL_REGISTRY = {
  tier1: {
    id: 'gemini-2.5-flash-lite',
    tier: 1,
    label: 'Simple / Economical',
    enabled: true,
    capabilities: ['text', 'code', 'fast-qa'],
    contextWindow: 1048576,
    outputLimit: 8192,
    pricingPer1MTokens: { inputUsd: 0.10, outputUsd: 0.40 },
    fallbackPriority: 3
  },
  tier2: {
    id: 'gemini-2.5-flash',
    tier: 2,
    label: 'Medium Complexity',
    enabled: true,
    capabilities: ['text', 'code', 'reasoning', 'step-by-step'],
    contextWindow: 1048576,
    outputLimit: 8192,
    pricingPer1MTokens: { inputUsd: 0.30, outputUsd: 2.50 },
    fallbackPriority: 2
  },
  tier3: {
    id: 'gemini-2.5-pro',
    tier: 3,
    label: 'Complex / Advanced Reasoning',
    enabled: true,
    capabilities: ['text', 'code', 'deep-reasoning', 'debugging', 'architecture'],
    contextWindow: 1048576,
    outputLimit: 8192,
    pricingPer1MTokens: { inputUsd: 1.25, outputUsd: 10.00 },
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
   DETERMINISTIC COMPLEXITY CLASSIFIER (Zero extra API calls)
   ============================================================================ */
function classifyComplexity(message, context) {
  const msg = String(message || '').trim();
  const lower = msg.toLowerCase();
  const codeLines = (msg.match(/\n/g) || []).length + 1;
  const hasFencedCode = /```/.test(msg);
  const codeLen = hasFencedCode ? (msg.match(/```[\s\S]*?```/g) || []).join('').length : 0;

  // Tier 3 signals: debugging, stack traces, architecture, async race/sync, optimization, large code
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

  // Tier 1 signals: short definitions, basic syntax, keyword meanings, simple queries
  const tier1Signals = [
    /^(what\s+is|define|meaning\s+of|syntax\s+of|give\s+a\s+basic\s+example|explain\s+this\s+keyword)\b/i,
    /\b(what\s+does\s+\w+\s+mean|short\s+summary|one\s+line|quick\s+recap)\b/i
  ];
  const hasComparison = /\b(difference\s+between|vs\.?|versus|compare|step\s+by\s+step|line\s+by\s+line|how\s+does\s+.*\s+work)\b/i.test(lower);

  if (!hasFencedCode && !hasComparison && msg.length <= 110 && (tier1Signals.some(rx => rx.test(lower)) || msg.split(/\s+/).length <= 12)) {
    return { tier: 1, reason: 'simple-definition-or-syntax' };
  }

  // Tier 2: conceptual explanations, comparisons, medium code, step-by-step walkthroughs
  return { tier: 2, reason: hasComparison ? 'comparison-or-walkthrough' : 'medium-conceptual' };
}

function getFallbackChain(startTier) {
  const ordered = [MODEL_REGISTRY.tier3, MODEL_REGISTRY.tier2, MODEL_REGISTRY.tier1]
    .filter(m => m && m.enabled && m.tier <= startTier)
    .sort((a, b) => b.tier - a.tier);
  return ordered;
}

/* ============================================================================
   RATE LIMITING & SUPABASE AUTH VERIFICATION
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

function isRetryableGeminiError(err) {
  const msg = String((err && err.message) || '').toLowerCase();
  const status = Number(err && (err.status || err.code || err.statusCode)) || 0;
  return status === 429 || status === 503 || status === 500 || status === 404 ||
    /quota|rate\s*limit|resource_exhausted|unavailable|overloaded|not\s*found/.test(msg);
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
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed' });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    return json(res, 503, {
      error: 'Focusly AI is not configured on this server (missing GEMINI_API_KEY).'
    });
  }

  const userId = await verifySupabaseUser(req);
  const rateKey = userId ? ('u:' + userId) : ('ip:' + clientIp(req));
  const limit = Number(process.env.AI_RATE_LIMIT_PER_MIN) || 15;
  if (!rateLimit(rateKey, limit)) {
    return json(res, 429, { error: 'Rate limit reached. Please wait a minute before asking again.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = null; }
  }
  if (!body || typeof body.message !== 'string') {
    return json(res, 400, { error: 'A "message" string is required.' });
  }

  const message = body.message.trim().slice(0, 2000);
  if (!message) return json(res, 400, { error: 'Message cannot be empty.' });

  const contextStr = typeof body.context === 'string'
    ? body.context.slice(0, 2200)
    : (body.context && typeof body.context === 'object' ? JSON.stringify(body.context).slice(0, 2200) : '');

  const classification = classifyComplexity(message, contextStr);
  const chain = getFallbackChain(classification.tier);
  const ai = new GoogleGenAI({ apiKey: geminiKey });

  const contents = [
    ...trimHistory(body.history),
    { role: 'user', parts: [{ text: message }] }
  ];

  const startedAt = Date.now();
  let lastErr = null;

  for (let i = 0; i < chain.length; i++) {
    const candidate = chain[i];
    try {
      const response = await generateWithTimeout(ai, candidate.id, {
        contents,
        config: {
          systemInstruction: SYSTEM_PROMPT + (contextStr ? '\n\nCONTEXT:\n' + contextStr : ''),
          maxOutputTokens: 900,
          temperature: 0.35
        }
      }, 18000);

      const text = response && response.text ? String(response.text).trim() : '';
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
      const retryable = isRetryableGeminiError(err);
      console.warn('[focusly:ai:fallback]', JSON.stringify({
        model: candidate.id,
        tier: candidate.tier,
        retryable,
        status: err.status || err.code || 502
      }));
      if (!retryable) break;
    }
  }

  const latencyMs = Date.now() - startedAt;
  const status = (lastErr && Number(lastErr.status)) || 503;
  console.warn('[focusly:ai:metric]', JSON.stringify({
    requestedTier: classification.tier,
    latencyMs,
    status
  }));

  if (status === 429) {
    return json(res, 429, { error: 'Focusly AI is temporarily busy (quota limit). Please try again shortly.' });
  }
  return json(res, 503, { error: 'Focusly AI is temporarily unavailable. Please try again in a moment.' });
}

handler.MODEL_REGISTRY = MODEL_REGISTRY;
handler.classifyComplexity = classifyComplexity;
handler.getFallbackChain = getFallbackChain;
module.exports = handler;
