const fs = require('fs');
const path = require('path');
const assert = require('assert');

let capturedResetOpts = null;
let welcomeCalls = 0;

global.window = global;
global.window.location = { hostname: 'focusly.tech', protocol: 'https:', origin: 'https://focusly.tech' };
global.fetch = async (url) => {
  if (String(url).includes('/api/welcome-email')) {
    welcomeCalls++;
    return { ok: true, json: async () => ({ ok: true, sent: true }) };
  }
  return { ok: true, json: async () => ({}) };
};

global.window.supabase = {
  createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: null } }),
      signUp: async (args) => ({
        data: {
          user: { id: 'u-new', email: args.email, identities: [{ id: 'i1' }] },
          session: { access_token: 'tok-123', user: { id: 'u-new', email: args.email } }
        },
        error: null
      }),
      signInWithPassword: async () => ({ data: { session: { user: { id: 'u-new', email: 'test@example.com' } } }, error: null }),
      resetPasswordForEmail: async (_email, opts) => {
        capturedResetOpts = opts;
        return { error: null };
      }
    },
    schema: () => ({
      from: () => ({ upsert: async () => ({ error: null }) })
    })
  })
};

require('./cloud.js');
const Cloud = global.window.FocuslyCloud;
const welcomeHandler = require('./api/welcome-email.js');

let passed = 0;
async function check(name, fn) {
  await fn();
  passed++;
  console.log('PASS:', name);
}

(async () => {
  await check('signUp grants immediate session and triggers non-blocking welcome email', async () => {
    welcomeCalls = 0;
    const res = await Cloud.signUp({ fullName: 'Sambhav', email: 'sambhav@example.com', password: 'Password123', goals: ['dsa'] });
    assert.strictEqual(res.ok, true);
    assert(res.session && res.session.access_token);
    assert.strictEqual(res.needsConfirmation, undefined);
    await new Promise(r => setTimeout(r, 20));
    assert.strictEqual(welcomeCalls, 1);
  });

  await check('buildWelcomeEmail includes exact subject, tagline, and https://focusly.tech', async () => {
    const mail = welcomeHandler.buildWelcomeEmail('Sambhav');
    assert.strictEqual(mail.subject, 'Welcome to Focusly — Your Journey Starts Now!');
    assert(mail.html.includes('Train Your Mind. Conquer Your Goals.'));
    assert(mail.html.includes('https://focusly.tech'));
    assert(mail.text.includes('Train Your Mind. Conquer Your Goals.'));
    assert(mail.text.includes('https://focusly.tech'));
  });

  await check('welcome-email endpoint rejects unauthenticated requests and degrades gracefully without SMTP', async () => {
    let status = 0;
    let body = '';
    const resMock = {
      setHeader: () => {},
      end: (s) => { body = s; },
      set statusCode(v) { status = v; },
      get statusCode() { return status; }
    };
    await welcomeHandler({ method: 'POST', headers: {} }, resMock);
    assert.strictEqual(status, 401);

    // Authenticated user with missing SMTP env degrades safely (status 200, skipped: true)
    const origFetch = global.fetch;
    global.fetch = async (u) => {
      if (String(u).includes('/auth/v1/user')) return { ok: true, json: async () => ({ id: 'u-smtp-test', email: 'a@b.com' }) };
      return { ok: true, json: async () => ([]) };
    };
    await welcomeHandler({ method: 'POST', headers: { authorization: 'Bearer tok' }, body: { name: 'A' } }, resMock);
    global.fetch = origFetch;
    assert.strictEqual(status, 200);
    assert.strictEqual(JSON.parse(body).skipped, true);
  });

  await check('Password reset redirects to https://focusly.tech/reset-password in production', async () => {
    global.window.location = { hostname: 'focusly.tech', protocol: 'https:', origin: 'https://focusly.tech' };
    await Cloud.resetPasswordForEmail('user@example.com');
    assert.strictEqual(capturedResetOpts.redirectTo, 'https://focusly.tech/reset-password');
  });

  await check('Obsolete verification UI and resendConfirmation removed from app.js and cloud.js', async () => {
    const appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
    const cloudJs = fs.readFileSync(path.join(__dirname, 'cloud.js'), 'utf8');
    assert(!appJs.includes('CONFIRM YOUR EMAIL'), 'Verification-pending screen still in app.js');
    assert(!appJs.includes('su-resend') && !appJs.includes('li-resend'), 'Resend buttons still in app.js');
    assert(!cloudJs.includes('resendConfirmation'), 'resendConfirmation still in cloud.js');
    assert(appJs.includes('showForgotPassword') && appJs.includes('showResetPassword'));
  });

  console.log(`ALL ${passed} AUTH & WELCOME EMAIL CHECKS PASSED`);
})();
