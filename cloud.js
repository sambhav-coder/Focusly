/* Authenticated Supabase sync & Email OTP / Magic Link authentication.
   The browser receives only the public publishable/anon key; every profile
   read/write is guarded by the user's Supabase Auth session and RLS policies
   in docs/supabase.sql. */
(function () {
  'use strict';
  const Cloud = {};
  let client = null;
  let configError = '';

  const FALLBACK_URL = 'https://zqumzjoajaeohdfmomjr.supabase.co';
  const FALLBACK_KEY = 'sb_publishable_moMhEqyTVIfhBnUxxn3b9A_KZzB3_xT';

  Cloud.ready = fetch('/api/config', { cache: 'no-store' })
    .then(r => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then(cfg => {
      const url = (cfg && cfg.supabaseUrl) || FALLBACK_URL;
      const key = (cfg && cfg.supabaseAnonKey) || FALLBACK_KEY;
      if (!url || !key || !window.supabase) {
        configError = 'supabase-not-configured';
        return null;
      }
      client = window.supabase.createClient(url, key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN' && session && window.FocuslyApp && window.FocuslyApp.onAuthSignedIn) {
          window.FocuslyApp.onAuthSignedIn(session);
        }
      });
      return client;
    })
    .catch(() => {
      configError = 'supabase-not-configured';
      return null;
    });

  Cloud.getSession = async function () {
    await Cloud.ready;
    if (!client) return null;
    const { data: { session } } = await client.auth.getSession();
    return session || null;
  };

  Cloud.sendOtp = async function (email, opts) {
    await Cloud.ready;
    if (!client) return { ok: false, reason: configError || 'supabase-not-configured' };
    opts = opts || {};
    const { error } = await client.auth.signInWithOtp({
      email: String(email || '').trim(),
      options: {
        shouldCreateUser: opts.shouldCreateUser !== false,
        emailRedirectTo: window.location.origin + window.location.pathname
      }
    });
    if (error) {
      const msg = String(error.message || '');
      if (/signups not allowed/i.test(msg) || /user not found/i.test(msg)) {
        return { ok: false, reason: 'no-account' };
      }
      return { ok: false, reason: msg };
    }
    return { ok: true };
  };

  Cloud.verifyOtp = async function (email, token) {
    await Cloud.ready;
    if (!client) return { ok: false, reason: configError || 'supabase-not-configured' };
    const cleanEmail = String(email || '').trim();
    const cleanToken = String(token || '').trim();
    const { data, error } = await client.auth.verifyOtp({
      email: cleanEmail,
      token: cleanToken,
      type: 'email'
    });
    if (error) return { ok: false, reason: error.message };
    return { ok: true, session: data && data.session };
  };

  // Legacy alias used by Profile sync button
  Cloud.connect = async function (email) {
    return Cloud.sendOtp(email, { shouldCreateUser: true });
  };

  Cloud.signOut = async function () {
    await Cloud.ready;
    if (!client) return { ok: true };
    const { error } = await client.auth.signOut();
    return error ? { ok: false, reason: error.message } : { ok: true };
  };

  Cloud.syncProfile = async function (profile) {
    await Cloud.ready;
    if (!client) return { ok: false, reason: configError || 'supabase-not-configured' };
    const { data: { session } } = await client.auth.getSession();
    if (!session) return { ok: false, reason: 'auth-required' };
    if (profile && profile.email && String(session.user.email || '').toLowerCase() !== String(profile.email || '').toLowerCase()) {
      return { ok: false, reason: 'email-mismatch' };
    }
    const { error } = await client.from('focusly_profiles').upsert({
      user_id: session.user.id,
      profile: profile,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    return error ? { ok: false, reason: error.message } : { ok: true };
  };

  Cloud.fetchProfile = async function (email) {
    await Cloud.ready;
    if (!client) return null;
    const { data: { session } } = await client.auth.getSession();
    if (!session) return null;
    if (email && String(session.user.email || '').toLowerCase() !== String(email || '').toLowerCase()) return null;
    const { data, error } = await client.from('focusly_profiles').select('profile').eq('user_id', session.user.id).maybeSingle();
    return error || !data ? null : data.profile;
  };

  Cloud.status = async function () {
    await Cloud.ready;
    if (!client) return { configured: false, signedIn: false };
    const { data: { session } } = await client.auth.getSession();
    return { configured: true, signedIn: !!session, email: session && session.user.email };
  };

  window.FocuslyCloud = Cloud;
}());
