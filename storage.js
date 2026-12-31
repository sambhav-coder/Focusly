// Focusly — persistence layer
// Primary storage: browser localStorage (versioned, migrated from legacy keys).
// Optional cloud sync: POST/GET /api/profile (Vercel serverless + KV/Redis REST, see README).
// The app works fully offline/local; when the API is configured, profiles and progress
// are backed up and can be restored on a new device by submitting the same e-mail.
(function () {
  'use strict';

  const STORAGE_KEY = 'focusly_v3';
  const LEGACY_KEY = 'focusly_sambhav_v2';
  const API_ENDPOINT = '/api/profile';

  function defaultState() {
    return {
      version: 3,
      user: null, // { id, name, email, goals:['dsa','flutter'], photoDataUrl, createdAt }
      route: 'intro',
      progress: {
        topics: {},        // topicId -> true
        lessons: {},       // lessonId -> 'completed'
        questions: {},     // questionId -> 'attempted' | 'solved' | 'revision'
        quizzes: {},       // quizId -> { score, total, at }
        projects: {},      // projectId -> 'completed'
        concepts: {},      // conceptId -> true (concept panel marked as learned)
        sprintDays: { dsa: [], flutter: [] },   // legacy 15-day sprint
        tasks: {},         // legacy sprint task checkboxes
        notes: {}          // legacy per-day notes
      },
      gamification: {
        xp: 0,
        streak: { current: 0, best: 0, lastDay: null },
        badges: {},        // badgeId -> awardedAt ISO
        milestones: {},    // milestoneId -> ISO
        history: []        // { at, type, label, xp }
      },
      certificates: {},    // 'dsa' | 'flutter' -> { id, issuedAt, trackLabel }
      ui: {
        activeDay: { dsa: 1, flutter: 1 },
        sidebarTab: { dsa: 'roadmap', flutter: 'roadmap' },
        roadmapQuery: '',
        trackTab: { dsa: 'roadmap', flutter: 'roadmap' },
        introSeen: false,
        challengeChosen: false,
        firstClimbDone: false
      },
      persistence: 'local' // 'local' | 'cloud'
    };
  }

  function migrateLegacy(parsed) {
    const next = defaultState();
    if (!parsed || typeof parsed !== 'object') return next;

    if (parsed.user) {
      next.user = {
        id: parsed.user.id || makeUserId(parsed.user.email, parsed.user.name),
        name: parsed.user.name || '',
        email: parsed.user.email || '',
        goals: Array.isArray(parsed.user.goals) ? parsed.user.goals : ['dsa'],
        photoDataUrl: parsed.user.avatarDataUrl || parsed.user.photoDataUrl || '',
        createdAt: parsed.user.createdAt || new Date().toISOString()
      };
    }
    if (Array.isArray(parsed.completedDays)) next.progress.sprintDays = { dsa: [], flutter: [] };
    if (parsed.completedDays && typeof parsed.completedDays === 'object') {
      next.progress.sprintDays.dsa = parsed.completedDays.dsa || [];
      next.progress.sprintDays.flutter = parsed.completedDays.flutter || [];
    }
    if (parsed.checkedTasks) next.progress.tasks = parsed.checkedTasks;
    if (parsed.notes) next.progress.notes = parsed.notes;
    if (parsed.activeDay) next.ui.activeDay = { ...next.ui.activeDay, ...parsed.activeDay };
    if (parsed.sidebarTab) next.ui.sidebarTab = { ...next.ui.sidebarTab, ...parsed.sidebarTab };
    if (typeof parsed.roadmapQuery === 'string') next.ui.roadmapQuery = parsed.roadmapQuery;
    if (parsed.user) next.ui.introSeen = true;
    return next;
  }

  function makeUserId(email, name) {
    const seed = String(email || name || 'focusly') + '|' + Date.now();
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fx_' + (h >>> 0).toString(36) + Date.now().toString(36).slice(-4);
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const base = defaultState();
        return {
          ...base,
          ...parsed,
          progress: { ...base.progress, ...(parsed.progress || {}) },
          gamification: { ...base.gamification, ...(parsed.gamification || {}) },
          ui: { ...base.ui, ...(parsed.ui || {}) },
          certificates: parsed.certificates || {}
        };
      }
      const legacyRaw = localStorage.getItem(LEGACY_KEY);
      if (legacyRaw) {
        const migrated = migrateLegacy(JSON.parse(legacyRaw));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch (err) {
      console.warn('[Focusly] Could not read saved state, starting fresh.', err);
    }
    return defaultState();
  }

  let state = load();
  let saveTimer = null;

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('[Focusly] Save failed (storage full?).', err);
      if (state.user && state.user.photoDataUrl) {
        // Retry once without the photo blob so progress is never lost.
        try {
          const light = JSON.parse(JSON.stringify(state));
          light.user.photoDataUrl = '';
          localStorage.setItem(STORAGE_KEY, JSON.stringify(light));
        } catch (_) { /* give up quietly */ }
      }
    }
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 150);
  }

  function saveNow() {
    clearTimeout(saveTimer);
    persist();
  }

  // ---- optional cloud sync (never blocks the UI) -------------------------
  function syncProfile() {
    if (!state.user) return Promise.resolve({ ok: false, reason: 'no-user' });
    const payload = {
      id: state.user.id,
      name: state.user.name,
      email: state.user.email,
      goals: state.user.goals,
      photoDataUrl: state.user.photoDataUrl || '',
      createdAt: state.user.createdAt,
      progress: state.progress,
      gamification: state.gamification,
      certificates: state.certificates
    };
    return fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then((r) => r.json().then((body) => ({ ok: r.ok, body })))
      .then(({ ok, body }) => {
        if (ok && body && body.persisted) {
          state.persistence = 'cloud';
          saveNow();
          return { ok: true };
        }
        state.persistence = 'local';
        save();
        return { ok: false, reason: body && body.error };
      })
      .catch(() => {
        state.persistence = 'local';
        return { ok: false, reason: 'unreachable' };
      });
  }

  function fetchProfile(email) {
    return fetch(API_ENDPOINT + '?email=' + encodeURIComponent(email), { method: 'GET' })
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => (body && body.profile ? body.profile : null))
      .catch(() => null);
  }

  // ---- public API --------------------------------------------------------
  const api = {
    getState() {
      return state;
    },
    update(fn) {
      fn(state);
      save();
      return state;
    },
    replace(next) {
      state = next;
      saveNow();
      return state;
    },
    reset() {
      state = defaultState();
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) { /* ignore */ }
      saveNow();
      return state;
    },
    saveNow,
    syncProfile,
    fetchProfile,
    makeUserId,
    exportJSON() {
      return JSON.stringify(state, null, 2);
    },
    importJSON(str) {
      const parsed = JSON.parse(str);
      if (!parsed || typeof parsed !== 'object' || !parsed.version) {
        throw new Error('Not a Focusly export file.');
      }
      api.replace(parsed);
      return state;
    },
    // Records a learning activity and maintains the daily streak.
    recordActivity(type, label, xp) {
      const g = state.gamification;
      const today = new Date();
      const dayKey = today.toISOString().slice(0, 10);
      const yesterday = new Date(today.getTime() - 86400000).toISOString().slice(0, 10);

      if (g.streak.lastDay !== dayKey) {
        g.streak.current = g.streak.lastDay === yesterday ? g.streak.current + 1 : 1;
        g.streak.lastDay = dayKey;
        g.streak.best = Math.max(g.streak.best || 0, g.streak.current);
      }
      if (xp) g.xp += xp;
      g.history.unshift({ at: new Date().toISOString(), type, label, xp: xp || 0 });
      if (g.history.length > 60) g.history.length = 60;
      save();
      return g;
    }
  };

  window.FocuslyStore = api;
})();
