/* Authenticated Supabase client for Focusly (isolated `focusly` schema).
   Shares the Supabase project with Oil without touching any `public` tables.
   Only the public publishable key is used in browser code; RLS protects all rows. */
(function () {
  'use strict';
  const Cloud = {};
  let client = null;
  let configError = '';

  const FALLBACK_URL = 'https://nbpgtppheqnlrwltqrlu.supabase.co';
  const FALLBACK_KEY = 'sb_publishable_3Yr1Tnrx-Z1_NgWJTLnhtg_HjfwCxoI';

  function db() {
    return client ? client.schema('focusly') : null;
  }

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

  Cloud.signUp = async function ({ fullName, email, password, goals }) {
    await Cloud.ready;
    if (!client) return { ok: false, reason: configError || 'supabase-not-configured' };

    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(fullName || '').trim();
    const cleanGoals = Array.isArray(goals) && goals.length ? goals : ['dsa'];

    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password: String(password || ''),
      options: {
        data: { full_name: cleanName, goals: cleanGoals },
        emailRedirectTo: window.location.origin + '/login'
      }
    });

    if (error) {
      const msg = String(error.message || '');
      if (/already registered|already exists/i.test(msg)) {
        return { ok: false, reason: 'An account with this email already exists. Please Log In.' };
      }
      return { ok: false, reason: msg };
    }

    // Supabase returns empty identities when email already exists and confirmation is enabled
    if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { ok: false, reason: 'An account with this email already exists. Please Log In.' };
    }

    if (data && data.session) {
      await Cloud.ensureInitialRecords(data.session, { fullName: cleanName, goals: cleanGoals });
      return { ok: true, session: data.session, needsConfirmation: false };
    }

    return { ok: true, user: data && data.user, needsConfirmation: true };
  };

  Cloud.signInWithPassword = async function ({ email, password }) {
    await Cloud.ready;
    if (!client) return { ok: false, reason: configError || 'supabase-not-configured' };

    const cleanEmail = String(email || '').trim().toLowerCase();
    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password: String(password || '')
    });

    if (error) {
      return { ok: false, reason: error.message || 'Invalid login credentials.' };
    }
    return { ok: true, session: data && data.session };
  };

  Cloud.signOut = async function () {
    await Cloud.ready;
    if (!client) return { ok: true };
    const { error } = await client.auth.signOut();
    return error ? { ok: false, reason: error.message } : { ok: true };
  };

  Cloud.resetPasswordForEmail = async function (email) {
    await Cloud.ready;
    if (!client) return { ok: false, reason: configError || 'supabase-not-configured' };
    const cleanEmail = String(email || '').trim().toLowerCase();
    const redirectTo = window.location.origin + '/reset-password';
    const { error } = await client.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
    if (error) {
      const msg = String(error.message || '');
      if (/rate\s*limit|too\s*many/i.test(msg)) {
        return { ok: false, reason: 'Too many reset requests. Please wait a minute and try again.' };
      }
      return { ok: false, reason: 'Could not send reset email right now. Please try again.' };
    }
    return { ok: true };
  };

  Cloud.updatePassword = async function (newPassword) {
    await Cloud.ready;
    if (!client) return { ok: false, reason: configError || 'supabase-not-configured' };
    const { data: { session } } = await client.auth.getSession();
    if (!session) {
      return { ok: false, reason: 'Your recovery session has expired or is invalid. Please request a new reset link.' };
    }
    const { data, error } = await client.auth.updateUser({ password: String(newPassword || '') });
    if (error) {
      return { ok: false, reason: error.message || 'Could not update password.' };
    }
    return { ok: true, user: data && data.user };
  };

  Cloud.onAuthStateChange = async function (cb) {
    await Cloud.ready;
    if (!client || typeof cb !== 'function') return null;
    return client.auth.onAuthStateChange(cb);
  };

  Cloud.ensureInitialRecords = async function (session, fallback) {
    if (!session || !session.user || !db()) return;
    const uid = session.user.id;
    const meta = session.user.user_metadata || {};
    const fullName = (fallback && fallback.fullName) || meta.full_name || String(session.user.email || 'Aimer').split('@')[0];
    const goals = (fallback && fallback.goals) || (Array.isArray(meta.goals) && meta.goals.length ? meta.goals : ['dsa']);

    const schema = db();
    const now = new Date().toISOString();

    await schema.from('profiles').upsert({
      user_id: uid,
      full_name: fullName,
      email: session.user.email,
      updated_at: now
    }, { onConflict: 'user_id', ignoreDuplicates: true });

    await schema.from('learning_goals').upsert({
      user_id: uid,
      dsa_enabled: goals.indexOf('dsa') >= 0,
      flutter_enabled: goals.indexOf('flutter') >= 0,
      active_track: goals[0] || 'dsa',
      updated_at: now
    }, { onConflict: 'user_id', ignoreDuplicates: true });

    await schema.from('user_settings').upsert({
      user_id: uid,
      updated_at: now
    }, { onConflict: 'user_id', ignoreDuplicates: true });

    await schema.from('dsa_progress').upsert({
      user_id: uid,
      updated_at: now
    }, { onConflict: 'user_id', ignoreDuplicates: true });

    await schema.from('flutter_progress').upsert({
      user_id: uid,
      updated_at: now
    }, { onConflict: 'user_id', ignoreDuplicates: true });
  };

  Cloud.syncProfile = async function (appState) {
    await Cloud.ready;
    if (!client || !db()) return { ok: false, reason: configError || 'supabase-not-configured' };
    const { data: { session } } = await client.auth.getSession();
    if (!session) return { ok: false, reason: 'auth-required' };

    const uid = session.user.id;
    const schema = db();
    const now = new Date().toISOString();
    const user = appState.user || {};
    const prog = appState.progress || {};
    const gam = appState.gamification || {};
    const goals = Array.isArray(user.goals) && user.goals.length ? user.goals : ['dsa'];
    const certs = appState.certificates || {};

    const results = await Promise.all([
      schema.from('profiles').upsert({
        user_id: uid,
        full_name: user.name || session.user.email,
        email: session.user.email,
        xp: gam.xp || 0,
        streak_current: (gam.streak && gam.streak.current) || 0,
        streak_best: (gam.streak && gam.streak.best) || 0,
        streak_last_day: (gam.streak && gam.streak.lastDay) || null,
        gamification: gam,
        updated_at: now
      }, { onConflict: 'user_id' }),

      schema.from('learning_goals').upsert({
        user_id: uid,
        dsa_enabled: goals.indexOf('dsa') >= 0,
        flutter_enabled: goals.indexOf('flutter') >= 0,
        active_track: (appState.ui && appState.ui.currentTrack) || goals[0] || 'dsa',
        updated_at: now
      }, { onConflict: 'user_id' }),

      schema.from('user_settings').upsert({
        user_id: uid,
        ui_state: appState.ui || {},
        updated_at: now
      }, { onConflict: 'user_id' }),

      schema.from('dsa_progress').upsert({
        user_id: uid,
        topics: prog.topics || {},
        questions: prog.questions || {},
        concepts: prog.concepts || {},
        quizzes: prog.quizzes || {},
        certificates: certs.dsa ? { dsa: certs.dsa } : {},
        updated_at: now
      }, { onConflict: 'user_id' }),

      schema.from('flutter_progress').upsert({
        user_id: uid,
        topics: prog.topics || {},
        projects: prog.projects || {},
        quizzes: prog.quizzes || {},
        certificates: certs.flutter ? { flutter: certs.flutter } : {},
        updated_at: now
      }, { onConflict: 'user_id' })
    ]);

    const firstErr = results.find(r => r && r.error);
    if (firstErr) return { ok: false, reason: firstErr.error.message };

    // Sync completed lessons & lesson notes into focusly.lessons
    const lessonIds = new Set([
      ...Object.keys(prog.lessons || {}),
      ...Object.keys(prog.lessonNotes || {})
    ]);
    if (lessonIds.size > 0) {
      const rows = [];
      lessonIds.forEach(lid => {
        const track = lid.indexOf('fl') === 0 || lid.indexOf('flutter') >= 0 ? 'flutter' : 'dsa';
        rows.push({
          user_id: uid,
          track: track,
          lesson_id: lid,
          status: (prog.lessons && prog.lessons[lid]) ? 'completed' : 'in_progress',
          notes: (prog.lessonNotes && prog.lessonNotes[lid]) || '',
          completed_at: (prog.lessons && prog.lessons[lid]) ? now : null,
          updated_at: now
        });
      });
      const { error: lErr } = await schema.from('lessons').upsert(rows, { onConflict: 'user_id,lesson_id' });
      if (lErr) return { ok: false, reason: lErr.message };
    }

    return { ok: true };
  };

  Cloud.fetchProfile = async function () {
    await Cloud.ready;
    if (!client || !db()) return null;
    const { data: { session } } = await client.auth.getSession();
    if (!session) return null;

    const uid = session.user.id;
    const schema = db();

    const [pRes, gRes, sRes, dRes, fRes, lRes] = await Promise.all([
      schema.from('profiles').select('*').eq('user_id', uid).maybeSingle(),
      schema.from('learning_goals').select('*').eq('user_id', uid).maybeSingle(),
      schema.from('user_settings').select('*').eq('user_id', uid).maybeSingle(),
      schema.from('dsa_progress').select('*').eq('user_id', uid).maybeSingle(),
      schema.from('flutter_progress').select('*').eq('user_id', uid).maybeSingle(),
      schema.from('lessons').select('*').eq('user_id', uid)
    ]);

    if (pRes.error) {
      console.warn('[Focusly] fetchProfile error:', pRes.error.message);
      return null;
    }

    if (!pRes.data) {
      // First login after email confirmation: initialize rows from auth metadata
      await Cloud.ensureInitialRecords(session);
      const retry = await schema.from('profiles').select('*').eq('user_id', uid).maybeSingle();
      if (!retry.data) return null;
      return Cloud.fetchProfile();
    }

    const p = pRes.data;
    const g = gRes.data || {};
    const goals = [];
    if (g.dsa_enabled) goals.push('dsa');
    if (g.flutter_enabled) goals.push('flutter');
    if (!goals.length) goals.push('dsa');

    const d = dRes.data || {};
    const f = fRes.data || {};
    const lessonsMap = {};
    const lessonNotesMap = {};
    (lRes.data || []).forEach(row => {
      if (row.status === 'completed') lessonsMap[row.lesson_id] = 'completed';
      if (row.notes) lessonNotesMap[row.lesson_id] = row.notes;
    });

    const mergedCerts = { ...(d.certificates || {}), ...(f.certificates || {}) };

    return {
      id: uid,
      name: p.full_name,
      email: p.email,
      goals: goals,
      photoDataUrl: '',
      createdAt: p.created_at,
      ui: (sRes.data && sRes.data.ui_state) || { currentTrack: g.active_track || goals[0] },
      progress: {
        topics: { ...(d.topics || {}), ...(f.topics || {}) },
        questions: d.questions || {},
        concepts: d.concepts || {},
        quizzes: { ...(d.quizzes || {}), ...(f.quizzes || {}) },
        projects: f.projects || {},
        lessons: lessonsMap,
        lessonNotes: lessonNotesMap
      },
      gamification: p.gamification && typeof p.gamification === 'object' ? p.gamification : {
        xp: p.xp || 0,
        streak: { current: p.streak_current || 0, best: p.streak_best || 0, lastDay: p.streak_last_day || null },
        badges: {},
        milestones: {},
        history: []
      },
      certificates: mergedCerts
    };
  };

  Cloud.status = async function () {
    await Cloud.ready;
    if (!client) return { configured: false, signedIn: false };
    const { data: { session } } = await client.auth.getSession();
    return { configured: true, signedIn: !!session, email: session && session.user.email };
  };

  Cloud.loadLessonRecords = async function (track) {
    await Cloud.ready;
    if (!client || !db()) return { ok: false, reason: 'supabase-not-configured', records: {} };
    const { data: { session } } = await client.auth.getSession();
    if (!session) return { ok: false, reason: 'auth-required', records: {} };

    const { data, error } = await db()
      .from('lessons')
      .select('lesson_id, status, notes, completed_at, updated_at')
      .eq('user_id', session.user.id)
      .eq('track', track || 'dsa');

    if (error) return { ok: false, reason: error.message, records: {} };
    const records = {};
    (data || []).forEach(r => {
      records[r.lesson_id] = {
        status: r.status || 'not_started',
        notes: r.notes || '',
        completed_at: r.completed_at || null,
        updated_at: r.updated_at || null
      };
    });
    return { ok: true, records };
  };

  Cloud.loadLessonNotes = async function (track) {
    const res = await Cloud.loadLessonRecords(track);
    if (!res.ok) return { ok: false, reason: res.reason, notes: {} };
    const notes = {};
    Object.keys(res.records).forEach(k => {
      if (res.records[k].notes) notes[k] = res.records[k].notes;
    });
    return { ok: true, notes };
  };

  Cloud.setLessonStatus = async function (track, lessonId, status) {
    await Cloud.ready;
    if (!client || !db()) return { ok: false, reason: 'supabase-not-configured' };
    const { data: { session } } = await client.auth.getSession();
    if (!session) return { ok: false, reason: 'auth-required' };

    const allowed = ['not_started', 'in_progress', 'completed'];
    const safeStatus = allowed.indexOf(status) >= 0 ? status : 'not_started';
    const now = new Date().toISOString();

    const { error } = await db()
      .from('lessons')
      .upsert({
        user_id: session.user.id,
        track: track || 'dsa',
        lesson_id: String(lessonId),
        status: safeStatus,
        completed_at: safeStatus === 'completed' ? now : null,
        updated_at: now
      }, { onConflict: 'user_id,lesson_id' });

    if (error) return { ok: false, reason: error.message };
    return { ok: true, status: safeStatus, updatedAt: now };
  };

  Cloud.saveLessonNote = async function (track, lessonId, notesText, existingStatus) {
    await Cloud.ready;
    if (!client || !db()) return { ok: false, reason: 'supabase-not-configured' };
    const { data: { session } } = await client.auth.getSession();
    if (!session) return { ok: false, reason: 'auth-required' };

    const now = new Date().toISOString();
    const safeStatus = ['not_started', 'in_progress', 'completed'].indexOf(existingStatus) >= 0
      ? existingStatus
      : 'not_started';

    const { error } = await db()
      .from('lessons')
      .upsert({
        user_id: session.user.id,
        track: track || 'dsa',
        lesson_id: String(lessonId),
        status: safeStatus,
        notes: String(notesText || ''),
        updated_at: now
      }, { onConflict: 'user_id,lesson_id' });

    if (error) return { ok: false, reason: error.message };
    return { ok: true, updatedAt: now };
  };

  Cloud.deleteLessonNote = async function (track, lessonId, existingStatus) {
    return Cloud.saveLessonNote(track, lessonId, '', existingStatus);
  };

  Cloud.loadActivity = async function () {
    await Cloud.ready;
    if (!client || !db()) return { ok: false, reason: 'supabase-not-configured', events: [] };
    const { data: { session } } = await client.auth.getSession();
    if (!session) return { ok: false, reason: 'auth-required', events: [] };

    const { data, error } = await db()
      .from('user_settings')
      .select('ui_state')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (error) return { ok: false, reason: error.message, events: [] };
    const list = (data && data.ui_state && Array.isArray(data.ui_state.recent_activity))
      ? data.ui_state.recent_activity
      : [];
    return { ok: true, events: list };
  };

  Cloud.logActivity = async function (evt) {
    await Cloud.ready;
    if (!client || !db()) return { ok: false };
    const { data: { session } } = await client.auth.getSession();
    if (!session) return { ok: false };

    const uid = session.user.id;
    const { data } = await db().from('user_settings').select('ui_state').eq('user_id', uid).maybeSingle();
    const uiState = (data && data.ui_state && typeof data.ui_state === 'object') ? { ...data.ui_state } : {};
    const list = Array.isArray(uiState.recent_activity) ? uiState.recent_activity.slice(0, 39) : [];
    list.unshift({
      type: evt.type,
      label: evt.label,
      moduleName: evt.moduleName || '',
      itemId: evt.itemId || '',
      moduleSlug: evt.moduleSlug || '',
      at: new Date().toISOString()
    });
    uiState.recent_activity = list;

    const { error } = await db().from('user_settings').upsert({
      user_id: uid,
      ui_state: uiState,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });

    return error ? { ok: false, reason: error.message } : { ok: true };
  };

  Cloud.loadFlutterState = async function () {
    await Cloud.ready;
    if (!client || !db()) return { ok: false, reason: 'supabase-not-configured', projects: {}, quizzes: {} };
    const { data: { session } } = await client.auth.getSession();
    if (!session) return { ok: false, reason: 'auth-required', projects: {}, quizzes: {} };

    const { data, error } = await db()
      .from('flutter_progress')
      .select('projects, quizzes')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (error) return { ok: false, reason: error.message, projects: {}, quizzes: {} };
    return {
      ok: true,
      projects: (data && data.projects) || {},
      quizzes: (data && data.quizzes) || {}
    };
  };

  Cloud.saveFlutterState = async function (patch) {
    await Cloud.ready;
    if (!client || !db()) return { ok: false, reason: 'supabase-not-configured' };
    const { data: { session } } = await client.auth.getSession();
    if (!session) return { ok: false, reason: 'auth-required' };

    const uid = session.user.id;
    const payload = { user_id: uid, updated_at: new Date().toISOString() };
    if (patch && patch.projects) payload.projects = patch.projects;
    if (patch && patch.quizzes) payload.quizzes = patch.quizzes;

    const { error } = await db()
      .from('flutter_progress')
      .upsert(payload, { onConflict: 'user_id' });

    return error ? { ok: false, reason: error.message } : { ok: true };
  };

  window.FocuslyCloud = Cloud;
}());
