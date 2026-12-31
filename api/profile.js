/**
 * Focusly — profile persistence (serverless)
 *
 *   GET  /api/profile?email=<address>   -> { profile } | { profile: null }
 *   POST /api/profile                   -> { persisted: true } | { persisted: false, error }
 *
 * Storage backend (no dependencies, plain REST):
 *   Vercel KV      : KV_REST_API_URL + KV_REST_API_TOKEN
 *   Upstash Redis  : UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 *
 * HONEST LIMITS — read this before enabling sync:
 *  - There is no authentication. Whoever knows an e-mail address can read or
 *    overwrite that record. This is a convenience backup, NOT an account
 *    system and NOT a security boundary.
 *  - If neither set of credentials is present the endpoint answers
 *    { persisted: false, error: 'store-not-configured' } and the app keeps
 *    working from localStorage.
 *  - Do not store anything secret here.
 */

const MAX_BODY = 1500 * 1024; // 1.5 MB
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMAIL_PREFIX = 'focusly:email:';
const USER_PREFIX = 'focusly:user:';

const buckets = new Map();

function rateLimit(ip, limit) {
  const now = Date.now();
  const win = Math.floor(now / 60000);
  const key = (ip || 'anon') + ':' + win;
  const n = (buckets.get(key) || 0) + 1;
  buckets.set(key, n);
  if (buckets.size > 4000) {
    for (const k of buckets.keys()) if (!k.endsWith(':' + win)) buckets.delete(k);
  }
  return n <= limit;
}

function clientIp(req) {
  const fwd = req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']);
  if (typeof fwd === 'string' && fwd.length) return fwd.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'anon';
}

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

function storeConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token: token };
}

/** Run one Redis command through the Upstash-compatible REST API. */
async function kv(cmd) {
  const cfg = storeConfig();
  if (!cfg) throw Object.assign(new Error('store-not-configured'), { code: 'NO_STORE' });

  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + cfg.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error('kv http ' + res.status + ' ' + text.slice(0, 200));
  }
  const data = await res.json();
  return Array.isArray(data) ? data[0] : data;
}

function sanitiseProfile(input) {
  if (!input || typeof input !== 'object') return null;
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  if (!EMAIL_RE.test(email)) return null;

  const goals = Array.isArray(input.goals)
    ? input.goals.filter(g => g === 'dsa' || g === 'flutter').slice(0, 2)
    : [];

  const id = typeof input.id === 'string' && input.id.length <= 64
    ? input.id
    : 'fx_' + Buffer.from(email).toString('base64').slice(0, 24).replace(/=+$/, '');

  const progress = input.progress && typeof input.progress === 'object' ? input.progress : {};
  const gamification = input.gamification && typeof input.gamification === 'object'
    ? input.gamification : { xp: 0, streak: { current: 0, best: 0, lastDay: null }, badges: {}, milestones: {}, history: [] };
  const certificates = input.certificates && typeof input.certificates === 'object' ? input.certificates : {};

  let photo = typeof input.photoDataUrl === 'string' ? input.photoDataUrl : '';
  if (photo.length > 400 * 1024) photo = ''; // keep the record small; the photo stays local

  return {
    version: 3,
    id: id,
    name: String(input.name || '').trim().slice(0, 60),
    email: email,
    goals: goals,
    photoDataUrl: photo,
    createdAt: typeof input.createdAt === 'string' ? input.createdAt : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    progress: progress,
    gamification: gamification,
    certificates: certificates
  };
}

module.exports = async function handler(req, res) {
  const limit = Number(process.env.PROFILE_RATE_LIMIT_PER_MIN) || 30;
  if (!rateLimit(clientIp(req), limit)) {
    return json(res, 429, { error: 'Too many requests' });
  }

  if (req.method === 'GET') {
    const email = String((req.query && req.query.email) || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return json(res, 400, { error: 'A valid e-mail query parameter is required.' });
    if (!storeConfig()) return json(res, 503, { profile: null, error: 'store-not-configured' });

    try {
      const id = await kv(['GET', EMAIL_PREFIX + email]);
      if (!id) return json(res, 200, { profile: null });
      const raw = await kv(['GET', USER_PREFIX + id]);
      if (!raw) return json(res, 200, { profile: null });
      const profile = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return json(res, 200, { profile: profile });
    } catch (err) {
      console.warn('[focusly:profile:get]', err.message);
      if (err.code === 'NO_STORE') return json(res, 503, { profile: null, error: 'store-not-configured' });
      return json(res, 502, { profile: null, error: 'store-unavailable' });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { error: 'Method not allowed' });
  }

  const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  if (raw.length > MAX_BODY) {
    return json(res, 413, { persisted: false, error: 'payload-too-large' });
  }

  let parsed;
  try { parsed = JSON.parse(raw); } catch (e) { return json(res, 400, { persisted: false, error: 'invalid-json' }); }

  const profile = sanitiseProfile(parsed);
  if (!profile) return json(res, 400, { persisted: false, error: 'invalid-profile' });

  if (!storeConfig()) {
    return json(res, 503, { persisted: false, error: 'store-not-configured' });
  }

  try {
    await kv(['SET', EMAIL_PREFIX + profile.email, profile.id]);
    await kv(['SET', USER_PREFIX + profile.id, JSON.stringify(profile)]);
    return json(res, 200, { persisted: true, id: profile.id, updatedAt: profile.updatedAt });
  } catch (err) {
    console.warn('[focusly:profile:post]', err.message);
    if (err.code === 'NO_STORE') return json(res, 503, { persisted: false, error: 'store-not-configured' });
    return json(res, 502, { persisted: false, error: 'store-unavailable' });
  }
};
