/* Authenticated Supabase sync. The browser receives only the public anon key;
   every profile read/write is guarded by the user's Supabase Auth session and
   the RLS policies in docs/supabase.sql. */
(function () {
  'use strict';
  const Cloud = {};
  let client = null;
  let configError = '';

  const FALLBACK_URL = 'https://zqumzjoajaeohdfmomjr.supabase.co';
  const FALLBACK_KEY = 'sb_publishable_moMhEqyTVIfhBnUxxn3b9A_KZzB3_xT';

  Cloud.ready = fetch('/api/config', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : {})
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
        if (event === 'SIGNED_IN' && session && window.FocuslyStore) {
          const user = window.FocuslyStore.getState().user;
          if (user && user.email.toLowerCase() === String(session.user.email || '').toLowerCase()) {
            window.FocuslyStore.syncProfile();
          }
        }
      });
      return client;
    })
    .catch(() => { configError = 'supabase-not-configured'; return null; });

  Cloud.connect = async function (email) {
    await Cloud.ready;
    if (!client) return { ok: false, reason: configError || 'supabase-not-configured' };
    const { error } = await client.auth.signInWithOtp({
      email: String(email || '').trim(),
      options: { emailRedirectTo: window.location.origin + window.location.pathname }
    });
    return error ? { ok: false, reason: error.message } : { ok: true, reason: 'check-email' };
  };

  Cloud.syncProfile = async function (profile) {
    await Cloud.ready;
    if (!client) return { ok: false, reason: configError || 'supabase-not-configured' };
    const { data: { session } } = await client.auth.getSession();
    if (!session) return { ok: false, reason: 'auth-required' };
    if (String(session.user.email || '').toLowerCase() !== String(profile.email || '').toLowerCase()) {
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
    if (!session || String(session.user.email || '').toLowerCase() !== String(email || '').toLowerCase()) return null;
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
