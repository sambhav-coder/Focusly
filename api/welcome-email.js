/**
 * Focusly — Welcome Email Serverless Endpoint (/api/welcome-email)
 *
 * Sends a one-time congratulations / welcome email after a genuine signup.
 * Prevents duplicates via focusly.user_settings.ui_state.welcome_email_sent
 * (using the authenticated user's Supabase JWT + RLS) and never blocks signup.
 */

const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://nbpgtppheqnlrwltqrlu.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_3Yr1Tnrx-Z1_NgWJTLnhtg_HjfwCxoI';

const SUBJECT = 'Welcome to Focusly — Your Journey Starts Now!';

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function buildWelcomeEmail(name) {
  const safeName = escapeHtml(String(name || 'Aimer').trim() || 'Aimer');
  let htmlTemplate = '';
  try {
    htmlTemplate = fs.readFileSync(path.join(__dirname, '..', 'emails', 'welcome-email.html'), 'utf8');
  } catch (_) {
    htmlTemplate = '<p>Congratulations and welcome to Focusly, {{NAME}}!</p><p>Train Your Mind. Conquer Your Goals.</p><p><a href="https://focusly.tech">https://focusly.tech</a></p>';
  }
  const html = htmlTemplate.replace(/\{\{NAME\}\}/g, safeName);
  const text = [
    'Congratulations and welcome to Focusly!',
    '',
    "You've taken the first step toward becoming more focused, consistent and productive.",
    '',
    'Focusly is here to help you build better habits, sharpen your skills, track your progress and stay committed to your goals.',
    '',
    "Remember, progress is built one focused day at a time. Don't wait for the perfect moment — start today and keep moving forward.",
    '',
    'Train Your Mind. Conquer Your Goals.',
    '',
    "We're excited to have you with us!",
    '',
    'Team Focusly',
    'https://focusly.tech'
  ].join('\n');

  return { subject: SUBJECT, html, text };
}

async function getAuthenticatedUser(req) {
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
    return (u && u.id && u.email) ? { user: u, token } : null;
  } catch (_) {
    return null;
  }
}

async function checkAndMarkWelcomeSent(uid, token, markSent) {
  try {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: 'Bearer ' + token,
      'Accept-Profile': 'focusly',
      'Content-Profile': 'focusly',
      'Content-Type': 'application/json'
    };
    const r = await fetch(SUPABASE_URL + '/rest/v1/user_settings?user_id=eq.' + encodeURIComponent(uid) + '&select=ui_state', { headers });
    if (!r.ok) return { alreadySent: false };
    const rows = await r.json().catch(() => []);
    const uiState = (rows && rows[0] && rows[0].ui_state && typeof rows[0].ui_state === 'object') ? rows[0].ui_state : {};
    if (uiState.welcome_email_sent) {
      return { alreadySent: true };
    }
    if (markSent) {
      const nextUi = Object.assign({}, uiState, {
        welcome_email_sent: true,
        welcome_email_sent_at: new Date().toISOString()
      });
      await fetch(SUPABASE_URL + '/rest/v1/user_settings?on_conflict=user_id', {
        method: 'POST',
        headers: Object.assign({}, headers, { Prefer: 'resolution=merge-duplicates' }),
        body: JSON.stringify({ user_id: uid, ui_state: nextUi, updated_at: new Date().toISOString() })
      }).catch(() => {});
    }
    return { alreadySent: false };
  } catch (_) {
    return { alreadySent: false };
  }
}

const recentSentInMemory = new Set();

async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed' });
  }

  const authCtx = await getAuthenticatedUser(req);
  if (!authCtx) {
    return json(res, 401, { ok: false, error: 'Authentication required' });
  }

  const { user, token } = authCtx;
  if (recentSentInMemory.has(user.id)) {
    return json(res, 200, { ok: true, alreadySent: true });
  }

  const dbCheck = await checkAndMarkWelcomeSent(user.id, token, false);
  if (dbCheck.alreadySent) {
    recentSentInMemory.add(user.id);
    return json(res, 200, { ok: true, alreadySent: true });
  }

  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 465;

  if (!smtpUser || !smtpPass) {
    return json(res, 200, { ok: false, skipped: true, reason: 'smtp-not-configured' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = {}; }
  }
  const displayName = (body && body.name) || (user.user_metadata && user.user_metadata.full_name) || user.email.split('@')[0];
  const emailContent = buildWelcomeEmail(displayName);

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass }
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || ('Focusly <' + smtpUser + '>'),
      to: user.email,
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html
    });

    recentSentInMemory.add(user.id);
    await checkAndMarkWelcomeSent(user.id, token, true);
    return json(res, 200, { ok: true, sent: true });
  } catch (err) {
    console.warn('[focusly:welcome-email]', err && err.message ? err.message : 'send failed');
    return json(res, 200, { ok: false, skipped: true, reason: 'smtp-send-failed' });
  }
}

handler.buildWelcomeEmail = buildWelcomeEmail;
module.exports = handler;
