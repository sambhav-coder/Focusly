const fs = require('fs');
const path = require('path');
const assert = require('assert');

let capturedSignUpOpts = null;
let capturedResendOpts = null;
let mockAuthMode = 'unconfirmed';

global.window = global;
global.window.location = { hostname: 'focusly.tech', protocol: 'https:', origin: 'https://focusly.tech' };
global.fetch = async () => ({ ok: true, json: async () => ({}) });
global.window.supabase = {
  createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: null } }),
      signUp: async (args) => {
        capturedSignUpOpts = args;
        return { data: { user: { id: 'u1', identities: [{ id: 'i1' }] }, session: null }, error: null };
      },
      signInWithPassword: async () => {
        if (mockAuthMode === 'unconfirmed') return { data: null, error: { code: 'email_not_confirmed', message: 'Email not confirmed' } };
        if (mockAuthMode === 'bad_pw') return { data: null, error: { code: 'invalid_credentials', message: 'Invalid login credentials' } };
        if (mockAuthMode === 'network') return { data: null, error: { message: 'Failed to fetch' } };
        return { data: { session: { user: { id: 'u1', email: 'test@example.com' } } }, error: null };
      },
      resend: async (args) => {
        capturedResendOpts = args;
        return { error: null };
      }
    },
    schema: () => ({})
  })
};

require('./cloud.js');
const Cloud = global.window.FocuslyCloud;

let passed = 0;
async function check(name, fn) {
  await fn();
  passed++;
  console.log('PASS:', name);
}

(async () => {
  await check('getAuthRedirectUrl uses production origin on focusly.tech and localhost in dev', async () => {
    global.window.location = { hostname: 'focusly.tech', protocol: 'https:', origin: 'https://focusly.tech' };
    assert.strictEqual(Cloud.getAuthRedirectUrl('/login'), 'https://focusly.tech/login');
    global.window.location = { hostname: 'localhost', protocol: 'http:', origin: 'http://localhost:8080' };
    assert.strictEqual(Cloud.getAuthRedirectUrl('/login'), 'http://localhost:8080/login');
    global.window.location = { hostname: 'focusly.tech', protocol: 'https:', origin: 'https://focusly.tech' };
  });

  await check('signUp sets emailRedirectTo to https://focusly.tech/login in production', async () => {
    const res = await Cloud.signUp({ fullName: 'Test User', email: 'NewUser@Example.com', password: 'Password123', goals: ['dsa'] });
    assert.strictEqual(res.ok, true);
    assert.strictEqual(res.needsConfirmation, true);
    assert.strictEqual(capturedSignUpOpts.options.emailRedirectTo, 'https://focusly.tech/login');
  });

  await check('signInWithPassword distinguishes unconfirmed, wrong credentials, and network errors', async () => {
    mockAuthMode = 'unconfirmed';
    const r1 = await Cloud.signInWithPassword({ email: 'newuser@example.com', password: 'Password123' });
    assert.strictEqual(r1.ok, false);
    assert.strictEqual(r1.code, 'email_not_confirmed');

    mockAuthMode = 'bad_pw';
    const r2 = await Cloud.signInWithPassword({ email: 'newuser@example.com', password: 'wrong' });
    assert.strictEqual(r2.ok, false);
    assert.strictEqual(r2.code, 'invalid_credentials');
    assert(!/not found/i.test(r2.reason), 'Should not say email not found');

    mockAuthMode = 'network';
    const r3 = await Cloud.signInWithPassword({ email: 'newuser@example.com', password: 'Password123' });
    assert.strictEqual(r3.ok, false);
    assert.strictEqual(r3.code, 'network_error');
  });

  await check('resendConfirmation sends signup resend with production redirect and enforces 60s cooldown', async () => {
    const r1 = await Cloud.resendConfirmation('newuser@example.com');
    assert.strictEqual(r1.ok, true);
    assert.strictEqual(capturedResendOpts.type, 'signup');
    assert.strictEqual(capturedResendOpts.options.emailRedirectTo, 'https://focusly.tech/login');

    const r2 = await Cloud.resendConfirmation('newuser@example.com');
    assert.strictEqual(r2.ok, false);
    assert(/wait \d+s/i.test(r2.reason));
  });

  await check('app.js wires resend buttons and separates signup confirmation from password recovery', async () => {
    const appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
    assert(appJs.includes('id="li-resend"'), 'Missing resend button on Login screen');
    assert(appJs.includes('id="su-resend"'), 'Missing resend button on SignUp confirmation screen');
    assert(appJs.includes('isConfirmCallback'), 'Missing confirmation callback handler in boot()');
  });

  console.log(`ALL ${passed} AUTH FLOW CHECKS PASSED`);
})();
