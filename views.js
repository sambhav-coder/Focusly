/* ============================================================================
   FOCUSLY · views.js
   Rendered views: Dashboard, Course (roadmap / A2Z sheet / lessons / projects
   / quizzes / 15-day sprint), Profile, Certificate.

   Follows docs/DATA-CONTRACT.md exactly:
     state.progress = { topics, lessons, questions, quizzes, projects, concepts,
                        sprintDays, tasks, notes }
     FocuslyStore  = getState/update/replace/reset/saveNow/exportJSON/importJSON/
                     recordActivity(type,label,xp)/syncProfile/fetchProfile
     FOCUSLY_GAMIFICATION = checkpoints/badges/completion/*Stats/evaluate/…
   ========================================================================== */
(function () {
  'use strict';

  const FV = {};
  const D = document;

  /* ------------------------------------------------------------- helpers */
  const $ = (sel, root) => (root || D).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || D).querySelectorAll(sel));

  function h(html) {
    const t = D.createElement('template');
    t.innerHTML = String(html).trim();
    return t.content.firstElementChild;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  const store = () => window.FocuslyStore;
  const st = () => window.FocuslyStore.getState();
  const G = () => window.FOCUSLY_GAMIFICATION;

  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }

  function fmtMinutes(m) {
    m = Math.max(0, Math.round(m || 0));
    if (m < 60) return m + 'm';
    const hrs = Math.floor(m / 60), rem = m % 60;
    return rem ? hrs + 'h ' + rem + 'm' : hrs + 'h';
  }

  function greeting() {
    const hr = new Date().getHours();
    if (hr < 5) return 'Still up';
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    if (hr < 21) return 'Good evening';
    return 'Burning the midnight oil';
  }

  function pct(done, total) {
    if (!total) return 0;
    return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
  }

  function progressBar(done, total, label) {
    const p = pct(done, total);
    return (
      '<div class="progress" role="progressbar" aria-valuenow="' + p +
      '" aria-valuemin="0" aria-valuemax="100"' +
      (label ? ' aria-label="' + esc(label) + '"' : '') + '>' +
      '<i style="width:' + p + '%"></i></div>'
    );
  }

  function statCard(icon, value, label) {
    return (
      '<div class="stat">' +
      '<div class="stat__icon" aria-hidden="true">' + icon + '</div>' +
      '<div class="stat__body"><b>' + esc(value) + '</b><span>' + esc(label) + '</span></div>' +
      '</div>'
    );
  }

  function emptyState(title, hint) {
    return (
      '<div class="empty">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V6a2 2 0 0 1 2-2h9l5 5v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M14 4v5h5"/></svg>' +
      '<p><b>' + esc(title) + '</b></p><span>' + esc(hint || '') + '</span>' +
      '</div>'
    );
  }

  function checkbox(labelText, checked, attrs) {
    return (
      '<label class="check">' +
      '<input type="checkbox"' + (checked ? ' checked' : '') + (attrs || '') + '>' +
      '<span aria-hidden="true"></span>' +
      '<span class="sr-only">' + esc(labelText) + '</span>' +
      '</label>'
    );
  }

  /* -------------------------------------------------- mutation + rewards */
  function commit(mutate, message, type) {
    const s = store().update(mutate);
    let awarded = [];
    try { awarded = G().evaluate(s) || []; } catch (e) { console.warn(e); }
    store().saveNow();
    if (message) FV.toast(message + (awarded.length ? ' · ' + awarded.map(a => a.label).join(', ') : ''), type || 'ok');
    else if (awarded.length) FV.toast(awarded.map(a => '🏆 ' + a.label).join('  '), 'ok');
    return awarded;
  }

  function award(kind, label) {
    const g = G();
    if (!g || !g.XP || g.XP[kind] == null) return 0;
    store().recordActivity(kind, label, g.XP[kind]);
    return g.XP[kind];
  }

  /* ================================================================ TOAST */
  FV.toast = function (msg, type) {
    let host = D.getElementById('toast');
    if (!host) {
      host = h('<div id="toast" class="toast" role="status" aria-live="polite"></div>');
      D.body.appendChild(host);
    }
    host.className = 'toast toast--' + (type || 'info') + ' is-show';
    host.textContent = msg;
    clearTimeout(FV.toast._t);
    FV.toast._t = setTimeout(() => {
      host.className = 'toast';
      host.textContent = '';
    }, 4200);
  };

  /* =============================================================== EVENTS */
  const handlers = {};
  FV.on = function (evt, fn) { (handlers[evt] = handlers[evt] || []).push(fn); };
  FV.emit = function (evt) {
    const args = Array.prototype.slice.call(arguments, 1);
    (handlers[evt] || []).forEach(fn => { try { fn.apply(null, args); } catch (e) { console.error(e); } });
  };
  function refresh() { FV.emit('refresh'); }

  /* ============================================================ DASHBOARD */
  FV.dashboard = function () {
    const s = st();
    const g = G();
    const root = h('<section class="view view--dashboard" aria-labelledby="dash-title"></section>');

    if (!s.user) {
      root.innerHTML =
        '<header class="view__head"><div>' +
        '<p class="eyebrow">Welcome</p>' +
        '<h1 id="dash-title" class="view__title">Join the AIMERS board</h1>' +
        '<p class="view__sub">Register once to unlock the mountain, roadmaps and your certificate.</p>' +
        '</div></header>' +
        '<button class="btn btn--primary" data-act="register">Register now</button>';
      root.addEventListener('click', e => {
        if (e.target.closest('[data-act="register"]')) FV.emit('edit-registration', { step: 1 });
      });
      return root;
    }

    const name = s.user.name || 'AIMER';
    const goalLabel = (s.user.goals || []).map(t => t.toUpperCase()).join(' · ') || 'NO GOAL SELECTED';

    const dsaStats = g.roadmapStats(s, 'dsa');
    const flStats = g.roadmapStats(s, 'flutter');
    const qStats = g.questionStats(s);
    const lStats = g.lessonStats(s);
    const pStats = g.projectStats(s);
    const quizStats = g.quizStats(s);
    const cp = g.checkpointProgress(s);
    const next = g.nextRecommendedAction(s);

    const enrolled = s.user.goals || [];
    const primaryTrack = enrolled[0] || 'dsa';
    const primaryStats = primaryTrack === 'flutter' ? flStats : dsaStats;

    const ringR = 34, circ = 2 * Math.PI * ringR;
    const off = circ - (cp.ratio * circ);

    const unlockedBadges = g.badges.filter(b => s.gamification.badges[b.id]);

    root.innerHTML =
      '<header class="view__head">' +
      '<div>' +
      '<p class="eyebrow">' + greeting() + ', ' + esc(name) + '</p>' +
      '<h1 id="dash-title" class="view__title">Your climb so far</h1>' +
      '<p class="view__sub">' + esc(goalLabel) + '</p>' +
      '</div>' +
      '<div class="view__head-actions">' +
      '<span class="pill pill--streak" title="Current streak">🔥 ' + (s.gamification.streak.current || 0) + ' day streak</span>' +
      '<button class="btn btn--primary" data-act="resume">Resume</button>' +
      '</div>' +
      '</header>' +

      '<div class="dash-grid">' +

      '<article class="card card--level">' +
      '<div class="xp-ring" role="img" aria-label="' + cp.achieved + ' of ' + cp.total + ' checkpoints reached">' +
      '<svg viewBox="0 0 80 80" aria-hidden="true">' +
      '<circle class="xp-ring__track" cx="40" cy="40" r="' + ringR + '"></circle>' +
      '<circle class="xp-ring__fill" cx="40" cy="40" r="' + ringR + '" stroke-dasharray="' + circ.toFixed(1) +
      '" stroke-dashoffset="' + off.toFixed(1) + '"></circle>' +
      '</svg>' +
      '<div class="xp-ring__label"><b>' + cp.achieved + '/' + cp.total + '</b><span>CHECKPOINTS</span></div>' +
      '</div>' +
      '<div class="level-copy">' +
      '<span class="mono">TOTAL XP</span>' +
      '<b>' + s.gamification.xp + ' XP</b>' +
      '<p>' + esc(g.nextCheckpoint(s) ? g.nextCheckpoint(s).hint : 'Every checkpoint reached.') + '</p>' +
      '</div>' +
      '</article>' +

      '<div class="stat-grid">' +
      (enrolled.indexOf('dsa') >= 0 ? statCard('📘', dsaStats.done + '/' + dsaStats.topics, 'DSA topics') : '') +
      (enrolled.indexOf('flutter') >= 0 ? statCard('📱', flStats.done + '/' + flStats.topics, 'Flutter topics') : '') +
      (enrolled.indexOf('dsa') >= 0 ? statCard('🎯', qStats.solved + '/' + qStats.total, 'Sheet problems') : '') +
      (enrolled.indexOf('flutter') >= 0 ? statCard('🧠', lStats.done + '/' + lStats.total, 'Course lessons') : '') +
      (enrolled.indexOf('flutter') >= 0 ? statCard('🏗️', pStats.done + '/' + pStats.total, 'Projects shipped') : '') +
      statCard('✅', quizStats.passed + '/' + (quizStats.taken || 0), 'Quizzes passed') +
      '</div>' +

      '<article class="card card--challenge">' +
      '<div class="card__head"><h2>Up next</h2><span class="pill pill--accent">' + esc(next.route.toUpperCase()) + '</span></div>' +
      '<p class="challenge__title">' + esc(next.label) + '</p>' +
      '<p class="challenge__meta">' + primaryStats.done + '/' + primaryStats.topics + ' topics in your primary track · ' +
      primaryStats.pct + '%</p>' +
      progressBar(primaryStats.done, primaryStats.topics) +
      '<button class="btn btn--primary" data-act="go" data-route="' + esc(next.route) + '">Take me there</button>' +
      '</article>' +

      '<article class="card card--rail">' +
      '<div class="card__head"><h2>Checkpoints</h2><span class="mono">' + cp.achieved + '/' + cp.total + '</span></div>' +
      '<ol class="rail">' +
      g.checkpoints.map(c => {
        const done = !!s.gamification.milestones[c.id] || c.test(s);
        return '<li class="rail__item' + (done ? ' is-done' : '') + '">' +
          '<span class="rail__dot" aria-hidden="true">' + (done ? '✓' : '') + '</span>' +
          '<b>' + esc(c.label) + '</b><span>' + esc(c.hint) + '</span></li>';
      }).join('') +
      '</ol>' +
      '</article>' +

      '<article class="card card--badges">' +
      '<div class="card__head"><h2>Badges</h2><span class="mono">' + unlockedBadges.length + '/' + g.badges.length + '</span></div>' +
      '<ul class="badges">' +
      g.badges.map(b => {
        const on = !!s.gamification.badges[b.id];
        return '<li class="badge' + (on ? ' is-on' : '') + '" title="' + esc(b.desc) + '">' +
          '<span aria-hidden="true">' + b.icon + '</span><b>' + esc(b.title) + '</b></li>';
      }).join('') +
      '</ul>' +
      '</article>' +

      '<article class="card card--activity">' +
      '<div class="card__head"><h2>Recent activity</h2></div>' +
      (s.gamification.history.length
        ? '<ul class="activity">' + s.gamification.history.slice(0, 6).map(a =>
          '<li><span class="activity__label">' + esc(a.label) + '</span>' +
          '<span class="mono">' + (a.xp ? '+' + a.xp + ' XP' : '') + '</span>' +
          '<time class="mono">' + esc(String(a.at).slice(0, 10)) + '</time></li>'
        ).join('') + '</ul>'
        : '<p class="muted">Complete a topic, lesson or problem to start your trail.</p>') +
      '</article>' +

      '</div>';

    root.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.getAttribute('data-act');
      if (act === 'resume') {
        const n = G().nextRecommendedAction(st());
        FV.emit('route', n.route === 'aimers' ? 'dashboard' : n.route, {});
      } else if (act === 'go') {
        const r = b.getAttribute('data-route');
        FV.emit('route', r === 'aimers' ? 'dashboard' : r, {});
      }
    });

    return root;
  };

  /* =============================================================== COURSE */
  const TABS = {
    dsa: [
      { id: 'roadmap', label: 'Roadmap' },
      { id: 'sheet', label: 'A2Z Sheet' },
      { id: 'revision', label: 'Revision' },
      { id: 'quiz', label: 'Quizzes' },
      { id: 'sprint', label: '15-Day Sprint' }
    ],
    flutter: [
      { id: 'roadmap', label: 'Roadmap' },
      { id: 'lessons', label: 'Lessons' },
      { id: 'projects', label: 'Projects' },
      { id: 'quiz', label: 'Quizzes' }
    ]
  };

  FV.course = function (params) {
    const track = params.track === 'flutter' ? 'flutter' : 'dsa';
    const allowed = TABS[track].map(t => t.id);
    const s = st();
    const saved = s.ui.trackTab && s.ui.trackTab[track];
    const tab = allowed.indexOf(params.tab) >= 0 ? params.tab
      : (allowed.indexOf(saved) >= 0 ? saved : 'roadmap');

    const rm = (window.FOCUSLY_ROADMAPS || {})[track];
    const stats = G().roadmapStats(s, track);

    const root = h('<section class="view view--course view--course-' + track + '" aria-labelledby="course-title"></section>');

    root.innerHTML =
      '<header class="view__head">' +
      '<div>' +
      '<p class="eyebrow">' + (track === 'dsa' ? 'Track 01' : 'Track 02') + '</p>' +
      '<h1 id="course-title" class="view__title">' + esc(rm ? rm.title : (track === 'dsa' ? 'Java DSA' : 'Flutter')) + '</h1>' +
      '<p class="view__sub">' + esc(rm && rm.tagline ? rm.tagline : '') + '</p>' +
      '<div class="course-progress"><span class="mono">' + stats.done + '/' + stats.topics + ' topics · ' + stats.pct + '%</span>' +
      progressBar(stats.done, stats.topics) + '</div>' +
      '</div>' +
      ((s.user && s.user.goals || []).length > 1 ? '<div class="view__head-actions">' +
      (s.user.goals.indexOf('dsa') >= 0 ? '<button class="btn btn--ghost' + (track === 'dsa' ? ' is-active' : '') + '" data-switch="dsa">DSA</button>' : '') +
      (s.user.goals.indexOf('flutter') >= 0 ? '<button class="btn btn--ghost' + (track === 'flutter' ? ' is-active' : '') + '" data-switch="flutter">Flutter</button>' : '') +
      '</div>' : '') +
      '</header>' +

      '<nav class="tabs" role="tablist" aria-label="Course sections">' +
      TABS[track].map(t =>
        '<button class="tabs__btn' + (t.id === tab ? ' is-active' : '') + '" role="tab" ' +
        'aria-selected="' + (t.id === tab) + '" data-tab="' + t.id + '">' + esc(t.label) + '</button>'
      ).join('') +
      '</nav>' +
      '<div class="tabs__panel" role="tabpanel" tabindex="0"></div>';

    const panel = $('.tabs__panel', root);

    const renderers = {
      roadmap: () => renderRoadmap(rm, track),
      sheet: () => renderSheet(),
      revision: () => renderRevision(),
      quiz: () => renderQuiz(track),
      sprint: () => renderSprint(),
      lessons: () => renderLessons(),
      projects: () => renderProjects()
    };
    panel.appendChild((renderers[tab] || renderers.roadmap)());

    root.addEventListener('click', e => {
      const t = e.target.closest('button[data-tab]');
      if (t) {
        const next = t.getAttribute('data-tab');
        store().update(s0 => {
          s0.ui.trackTab = s0.ui.trackTab || { dsa: 'roadmap', flutter: 'roadmap' };
          s0.ui.trackTab[track] = next;
        });
        FV.emit('route', track, { tab: next });
        return;
      }
      const sw = e.target.closest('button[data-switch]');
      if (sw) FV.emit('route', sw.getAttribute('data-switch'), { tab: null });
    });

    return root;
  };

  /* ------------------------------------------------------------- roadmap */
  /* Keep the Rivaan course visibly attached to the Flutter roadmap phases.
     Links open the original video at the curated segment start time. */
  function flutterPhaseVideos(track, phaseId) {
    if (track !== 'flutter') return '';
    const phaseLessons = {
      'phase-1': ['fl-l01', 'fl-l11'],
      'phase-2': ['fl-l02', 'fl-l03', 'fl-l04', 'fl-l05', 'fl-l06', 'fl-l07', 'fl-l08', 'fl-l09', 'fl-l10'],
      'phase-3': ['fl-l12', 'fl-l13', 'fl-l14', 'fl-l15', 'fl-l16', 'fl-l17', 'fl-l20', 'fl-l21', 'fl-l22'],
      'phase-4': ['fl-l23', 'fl-l25', 'fl-l26', 'fl-l27', 'fl-l28', 'fl-l29'],
      'phase-5': ['fl-l18', 'fl-l19'],
      'phase-6': ['fl-l24'],
      'phase-7': []
    };
    const ids = phaseLessons[phaseId] || [];
    const lessons = (window.FLUTTER_LESSONS || []).filter(l => ids.indexOf(l.id) >= 0);
    if (!lessons.length) return '<p class="flutter-source-note">No Rivaan Ranawat segment is mapped to this phase yet.</p>';
    return '<aside class="flutter-video-map" aria-label="Rivaan Ranawat video lessons">' +
      '<div class="flutter-video-map__head"><span class="flutter-video-map__play" aria-hidden="true">▶</span>' +
      '<span><b>Rivaan Ranawat</b><small>Mapped course segments for this phase</small></span></div>' +
      '<div class="flutter-video-map__list">' + lessons.map(l =>
        '<button type="button" data-rivaan-video="' + esc(l.videoId) + '" data-start="' + Number(l.startSec || 0) + '" data-end="' + Number(l.endSec || 0) + '" data-title="' + esc(l.topic) + '">' +
        '<span>▶ ' + esc(l.topic) + '</span><time>' + secToClock(l.startSec) + '</time></button>'
      ).join('') + '</div><div class="flutter-video-player" hidden></div></aside>';
  }

  function renderRoadmap(rm, track) {
    const wrap = h('<div class="roadmap"></div>');
    if (!rm) { wrap.appendChild(h(emptyState('Roadmap not loaded', 'The data module is missing.'))); return wrap; }

    const s = st();
    const concepts = window.FOCUSLY_CONCEPTS || {};

    rm.phases.forEach((phase, i) => {
      const topics = phase.topics || [];
      const doneN = topics.filter(t => s.progress.topics[t.id]).length;
      const complete = topics.length > 0 && doneN === topics.length;
      const prev = rm.phases[i - 1];
      const locked = !!prev && !(prev.topics || []).every(t => s.progress.topics[t.id]) && !complete;
      const openByDefault = !complete && !locked && i === firstOpenIndex(rm, s);

      const card = h(
        '<article class="phase' + (complete ? ' is-done' : '') + (locked ? ' is-locked' : '') + '">' +
        '<button class="phase__bar" aria-expanded="' + openByDefault + '">' +
        '<span class="phase__idx mono">' + String(phase.number || i + 1).padStart(2, '0') + '</span>' +
        '<span class="phase__main">' +
        '<b>' + esc(phase.title) + '</b>' +
        '<span class="phase__meta">' + doneN + '/' + topics.length + ' topics' +
        (locked ? ' · locked' : '') + '</span>' +
        '</span>' +
        '<span class="phase__chev" aria-hidden="true">▾</span>' +
        '</button>' +
        '<div class="phase__body"' + (openByDefault ? '' : ' hidden') + '></div>' +
        '</article>'
      );

      const body = $('.phase__body', card);
      body.innerHTML =
        (phase.summary ? '<p class="phase__desc">' + esc(phase.summary) + '</p>' : '') +
        (locked
          ? '<div class="notice notice--lock">🔒 Finish <b>' + esc(prev.title) + '</b> to unlock this phase.</div>'
          : '') +
        flutterPhaseVideos(track, phase.id) +
        '<div class="topic-list"></div>';
      const phasePlayer = $('.flutter-video-player', body);
      $$('[data-rivaan-video]', body).forEach(button => button.addEventListener('click', () => {
        const id = button.getAttribute('data-rivaan-video');
        const start = Number(button.getAttribute('data-start')) || 0;
        const end = Number(button.getAttribute('data-end')) || 0;
        const title = button.getAttribute('data-title') || 'Flutter lesson';
        phasePlayer.innerHTML = '<iframe title="' + esc(title + ' · Rivaan Ranawat') + '" src="https://www.youtube-nocookie.com/embed/' +
          encodeURIComponent(id) + '?start=' + start + '&end=' + end + '&autoplay=1&rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>';
        phasePlayer.hidden = false;
      }));
      const list = $('.topic-list', body);

      topics.forEach(topic => {
        const done = !!s.progress.topics[topic.id];
        const con = topic.conceptId ? concepts[topic.conceptId] : null;

        const item = h(
          '<div class="topic' + (done ? ' is-done' : '') + '">' +
          '<div class="topic__head">' +
          checkbox('Mark ' + topic.title + ' complete', done,
            ' data-topic="' + esc(topic.id) + '"' + (locked ? ' disabled' : '')) +
          '<div class="topic__main">' +
          '<b>' + esc(topic.title) + '</b>' +
          (topic.blurb ? '<p>' + esc(topic.blurb) + '</p>' : '') +
          '</div>' +
          '</div>' +
          '<div class="topic__body"></div>' +
          '</div>'
        );

        const tb = $('.topic__body', item);
        if (con) {
          let html = '';
          if (con.summary) html += '<p class="topic__summary">' + esc(con.summary) + '</p>';
          if (con.video && con.video.verified) {
            html += '<a class="btn btn--mini" target="_blank" rel="noopener noreferrer" href="' +
              esc('https://www.youtube.com/watch?v=' + con.video.videoId) + '">' +
              '▶ ' + esc(con.video.title || 'Watch') +
              (con.video.duration ? ' <span class="mono">' + esc(con.video.duration) + '</span>' : '') + '</a>' +
              '<span class="chip">' + esc(con.video.creator || '') + '</span>';
          } else if (con.videoNote) {
            html += '<p class="muted">' + esc(con.videoNote) + '</p>';
          }
          html += '<label class="check check--inline"><input type="checkbox"' +
            (s.progress.concepts[topic.conceptId] ? ' checked' : '') +
            ' data-concept="' + esc(topic.conceptId) + '"><span aria-hidden="true"></span>' +
            '<span>I understand this concept</span></label>';
          tb.innerHTML = html;
        }
        list.appendChild(item);
      });

      $('.phase__bar', card).addEventListener('click', () => {
        const open = card.classList.toggle('is-open');
        $('.phase__bar', card).setAttribute('aria-expanded', String(open));
        body.hidden = !open;
      });

      card.addEventListener('change', e => {
        const tc = e.target.closest('input[data-topic]');
        if (tc) {
          const id = tc.getAttribute('data-topic');
          if (tc.checked) {
            award('topicCompleted', 'Completed topic: ' + titleOfTopic(rm, id));
            commit(() => { st().progress.topics[id] = true; }, 'Topic complete', 'ok');
          } else {
            commit(() => { delete st().progress.topics[id]; }, 'Topic reopened', 'info');
          }
          refresh();
          return;
        }
        const cc = e.target.closest('input[data-concept]');
        if (cc) {
          const id = cc.getAttribute('data-concept');
          if (cc.checked) {
            award('conceptLearned', 'Concept understood: ' + id);
            commit(() => { st().progress.concepts[id] = true; }, 'Concept marked as understood', 'ok');
          } else {
            commit(() => { delete st().progress.concepts[id]; }, '', 'info');
          }
          refresh();
        }
      });

      wrap.appendChild(card);
    });

    return wrap;
  }

  function firstOpenIndex(rm, s) {
    for (let i = 0; i < rm.phases.length; i++) {
      const t = rm.phases[i].topics || [];
      if (!t.every(x => s.progress.topics[x.id])) return i;
    }
    return -1;
  }

  function titleOfTopic(rm, id) {
    let out = id;
    (rm.phases || []).forEach(p => (p.topics || []).forEach(t => { if (t.id === id) out = t.title; }));
    return out;
  }

  /* ------------------------------------------------------------ A2Z sheet */
  function practiceLink(item) {
    if (item.external) return { href: item.external, label: 'Open problem', kind: 'external' };
    if (item.blog) return { href: 'https://takeuforward.org' + item.blog, label: 'Explanation', kind: 'blog' };
    if (item.video) return { href: item.video, label: 'Watch', kind: 'video' };
    return null;
  }

  function blogLink(item) {
    if (item.blog && item.external) return { href: 'https://takeuforward.org' + item.blog, label: 'Notes' };
    if (item.blog) return null;
    if (item.video && item.external) return { href: item.video, label: 'Video' };
    return null;
  }

  function renderSheet() {
    const sheet = window.A2Z_SHEET;
    const wrap = h('<div class="sheet"></div>');
    if (!sheet) { wrap.appendChild(h(emptyState('A2Z sheet not loaded', 'data/a2z.js is missing.'))); return wrap; }

    const s = st();
    let total = 0, done = 0;
    countSheet(sheet.modules, s, { get: () => total, set: v => { total = v; }, getD: () => done, setD: v => { done = v; } });

    const head = h(
      '<div class="sheet__head">' +
      '<div><b>Striver A2Z DSA Course Sheet</b>' +
      '<p class="muted">Extracted from <span class="mono">' + esc(sheet.source) + '</span> on ' +
      esc(sheet.fetchedAt) + ' — every row below is an official entry.</p></div>' +
      '<div class="sheet__count"><b>' + done + '/' + total + '</b><span>problems solved</span></div>' +
      '</div>' +
      progressBar(done, total, 'A2Z problems solved') +
      '<div class="sheet__legend"><span class="muted">Practice rows open the official LeetCode problem where one exists, ' +
      'otherwise the takeUforward explanation.</span></div>'
    );
    wrap.appendChild(head);

    const tree = h('<div class="sheet__tree"></div>');
    sheet.modules.forEach((m, i) => tree.appendChild(renderSheetSection(m, 0, i === 0)));
    wrap.appendChild(tree);

    wrap.addEventListener('change', e => {
      const cb = e.target.closest('input[data-problem]');
      if (!cb) return;
      const slug = cb.getAttribute('data-problem');
      const title = cb.getAttribute('data-title') || slug;
      if (cb.checked) {
        const old = questionRecord(st().progress.questions[slug]);
        if (old.status !== 'solved' && !old.rewarded) award('questionSolved', 'Solved: ' + title);
          commit(() => {
          const prev = questionRecord(st().progress.questions[slug]);
          st().progress.questions[slug] = Object.assign({}, prev, { status: 'solved', solvedAt: new Date().toISOString(), rewarded: true });
        }, 'Problem solved', 'ok');
      } else {
        commit(() => {
          const prev = questionRecord(st().progress.questions[slug]);
          if (prev.attempts) st().progress.questions[slug] = Object.assign({}, prev, { status: 'attempted', solvedAt: null });
          else delete st().progress.questions[slug];
        }, 'Problem reopened', 'info');
      }
      refresh();
    });

    wrap.addEventListener('click', e => {
      const toggle = e.target.closest('[data-concept-toggle]');
      if (toggle) {
        const panel = toggle.parentElement.querySelector('.a2z-concept__panel');
        panel.hidden = !panel.hidden;
        toggle.setAttribute('aria-expanded', String(!panel.hidden));
        return;
      }
      const play = e.target.closest('[data-play-concept]');
      if (play) {
        const panel = play.closest('.a2z-concept__panel');
        const player = panel && panel.querySelector('[data-concept-player]');
        const video = panel && panel.querySelector('[data-video-id]');
        if (player && video) {
          player.hidden = false;
          player.innerHTML = '<iframe title="' + esc(video.getAttribute('data-video-title')) + '" src="https://www.youtube-nocookie.com/embed/' +
            encodeURIComponent(video.getAttribute('data-video-id')) + '?rel=0" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
          play.disabled = true;
          play.textContent = 'Playing here';
        }
        return;
      }
      const row = e.target.closest('.row');
      const slug = row && row.querySelector('input[data-problem]') && row.querySelector('input[data-problem]').getAttribute('data-problem');
      if (!slug) return;
      if (e.target.closest('[data-attempt]')) {
        commit(() => {
          const prev = questionRecord(st().progress.questions[slug]);
          st().progress.questions[slug] = Object.assign({}, prev, { status: prev.status === 'solved' ? 'solved' : 'attempted', attempts: prev.attempts + 1 });
        }, 'Attempt logged', 'info');
        refresh();
      } else if (e.target.closest('[data-revision]')) {
        const prev = questionRecord(st().progress.questions[slug]);
        if (prev.status === 'solved') { FV.toast('Reopen the solved problem before adding it to revision.', 'info'); return; }
        commit(() => {
          const now = questionRecord(st().progress.questions[slug]);
          st().progress.questions[slug] = Object.assign({}, now, { status: now.status === 'revision' ? (now.attempts ? 'attempted' : 'new') : 'revision' });
        }, 'Revision list updated', 'info');
        refresh();
      }
    });
    wrap.addEventListener('change', e => {
      if (!e.target.matches('textarea[data-question-notes]')) return;
      const row = e.target.closest('.row');
      const cb = row && row.querySelector('input[data-problem]');
      if (!cb) return;
      const slug = cb.getAttribute('data-problem');
      store().update(s0 => {
        const prev = questionRecord(s0.progress.questions[slug]);
        s0.progress.questions[slug] = Object.assign({}, prev, { notes: e.target.value });
      });
    });

    return wrap;
  }

  function countSheet(list, s, acc) {
    let total = 0, done = 0;
    (list || []).forEach(n => {
      if (n.type === 'item') {
        if (n.kind === 'practice') { total++; if (questionRecord(s.progress.questions[n.slug]).status === 'solved') done++; }
      } else {
        const sub = countSheet(n.children, s, acc);
        total += sub.total; done += sub.done;
      }
    });
    if (acc) { acc.set(acc.get() + total); acc.setD(acc.getD() + done); }
    return { total: total, done: done };
  }

  function renderRevision() {
    const wrap = h('<div class="revision-list"></div>');
    const sheet = window.A2Z_SHEET;
    if (!sheet) { wrap.appendChild(h(emptyState('A2Z sheet not loaded', 'Revision items need the DSA sheet data.'))); return wrap; }
    const records = [];
    function visit(nodes, rootSlug, parentSlug) {
      (nodes || []).forEach(n => {
        if (n.type === 'item' && n.kind === 'practice') {
          const rec = questionRecord(st().progress.questions[n.slug]);
          if (rec.status === 'revision') {
            const map = window.A2Z_CONCEPT_MAP || {};
            const id = map[parentSlug] || map[rootSlug] || window.A2Z_CONCEPT_FALLBACK;
            records.push({ item: n, rec: rec, concept: (window.FOCUSLY_CONCEPTS || {})[id] });
          }
        } else if (n.children) {
          visit(n.children, rootSlug || n.slug, n.slug);
        }
      });
    }
    visit(sheet.modules, null, null);
    if (!records.length) {
      wrap.appendChild(h(emptyState('Your revision list is clear', 'Mark a Striver A2Z problem for revision when you want to revisit it.')));
      return wrap;
    }
    records.forEach(({ item, rec, concept }) => {
      const link = practiceLink(item);
      const card = h('<article class="card revision-card"><div><p class="eyebrow">' + esc(concept && concept.name || 'DSA concept') + '</p>' +
        '<h3>' + esc(item.title) + '</h3><p class="muted">' + rec.attempts + ' recorded attempt' + (rec.attempts === 1 ? '' : 's') +
        (rec.notes ? ' · Note saved' : '') + '</p></div><div class="lesson-card__actions">' +
        (link ? '<a class="btn btn--ghost" href="' + esc(link.href) + '" target="_blank" rel="noopener noreferrer">Open problem</a>' : '') +
        '<button class="btn btn--ghost" data-remove-revision="' + esc(item.slug) + '">Remove from revision</button>' +
        '<button class="btn btn--primary" data-revision-solved="' + esc(item.slug) + '">Mark solved</button></div>' +
        (rec.notes ? '<p class="revision-card__notes">' + esc(rec.notes) + '</p>' : '') + '</article>');
      wrap.appendChild(card);
    });
    wrap.addEventListener('click', e => {
      const solved = e.target.closest('[data-revision-solved]');
      const remove = e.target.closest('[data-remove-revision]');
      const button = solved || remove;
      if (!button) return;
      const slug = button.getAttribute(solved ? 'data-revision-solved' : 'data-remove-revision');
      const prev = questionRecord(st().progress.questions[slug]);
      if (solved && !prev.rewarded) award('questionSolved', 'Solved: ' + slug);
      commit(() => {
        const current = questionRecord(st().progress.questions[slug]);
        st().progress.questions[slug] = Object.assign({}, current, solved
          ? { status: 'solved', solvedAt: new Date().toISOString(), rewarded: true }
          : { status: current.attempts ? 'attempted' : 'new' });
      }, solved ? 'Problem solved' : 'Removed from revision', solved ? 'ok' : 'info');
      refresh();
    });
    return wrap;
  }

  function questionRecord(value) {
    if (value && typeof value === 'object') return {
      status: value.status || 'attempted', attempts: Number(value.attempts) || 0,
      notes: typeof value.notes === 'string' ? value.notes : '', solvedAt: value.solvedAt || null, rewarded: !!value.rewarded
    };
    return { status: value === 'solved' ? 'solved' : value === 'revision' ? 'revision' : value === 'attempted' ? 'attempted' : 'new', attempts: value ? 1 : 0, notes: '', solvedAt: null, rewarded: value === 'solved' };
  }

  function renderSheetSection(section, depth, openByDefault, parentSlug) {
    const s = st();
    const counts = countSheet(section.children, s, null);

    const box = h(
      '<section class="mod" style="--depth:' + depth + '">' +
      '<button class="mod__bar" aria-expanded="' + (openByDefault ? 'true' : 'false') + '">' +
      '<span class="mod__main"><b>' + esc(section.title) + '</b>' +
      '<span class="mod__meta">' + counts.done + '/' + counts.total + ' solved</span></span>' +
      '<span class="mod__chev" aria-hidden="true">▾</span>' +
      '</button>' +
      '<div class="mod__body"' + (openByDefault ? '' : ' hidden') + '></div>' +
      '</section>'
    );
    const body = $('.mod__body', box);

    const moduleSlug = depth === 0 ? section.slug : (parentSlug || section.slug);
    section.children.forEach(child => {
      if (child.type === 'item') body.appendChild(renderSheetItem(child, section.slug, moduleSlug));
      else body.appendChild(renderSheetSection(child, depth + 1, false, moduleSlug));
    });

    $('.mod__bar', box).addEventListener('click', () => {
      const open = box.classList.toggle('is-open');
      $('.mod__bar', box).setAttribute('aria-expanded', String(open));
      body.hidden = !open;
    });
    return box;
  }

  function renderSheetItem(item, sectionSlug, moduleSlug) {
    if (item.kind !== 'practice') {
      const href = item.kind === 'contest'
        ? (item.blog ? 'https://takeuforward.org' + item.blog : item.video)
        : (item.video || (item.blog ? 'https://takeuforward.org' + item.blog : null));
      const label = item.kind === 'contest' ? 'Contest' : 'Learning';
      if (!href) return h('<div class="row row--static"><span class="row__main"><b>' + esc(item.title) + '</b>' +
        '<span class="row__sub">' + label + '</span></span></div>');
      return h(
        '<a class="row row--' + item.kind + '" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="row__idx mono" aria-hidden="true">' + (item.kind === 'contest' ? '🏁' : '▶') + '</span>' +
        '<span class="row__main"><b>' + esc(item.title) + '</b>' +
        '<span class="row__sub">' + label + (item.time ? ' · ' + esc(item.time) : '') + '</span></span>' +
        '</a>'
      );
    }

    const s = st();
    const rec = questionRecord(s.progress.questions[item.slug]);
    const isDone = rec.status === 'solved';
    const primary = practiceLink(item);
    const secondary = blogLink(item);
    const conceptMap = window.A2Z_CONCEPT_MAP || {};
    const conceptId = conceptMap[sectionSlug] || conceptMap[moduleSlug] || window.A2Z_CONCEPT_FALLBACK;
    const concept = (window.FOCUSLY_CONCEPTS || {})[conceptId];
    const conceptName = (concept && concept.name) || (conceptId || 'Concept pending verification');
    const conceptVideo = concept && concept.video && concept.video.verified ? concept.video : null;

    return h(
      '<div class="row' + (isDone ? ' is-done' : '') + '">' +
      checkbox('Mark ' + item.title + ' solved', isDone,
        ' data-problem="' + esc(item.slug) + '" data-title="' + esc(item.title) + '"') +
      '<div class="row__main">' +
      (primary
        ? '<a href="' + esc(primary.href) + '" target="_blank" rel="noopener noreferrer"><b>' + esc(item.title) + '</b></a>'
        : '<b>' + esc(item.title) + '</b>') +
      '<span class="row__sub">' +
      (secondary ? '<a href="' + esc(secondary.href) + '" target="_blank" rel="noopener noreferrer">' + esc(secondary.label) + '</a> · ' : '') +
      (item.difficulty ? 'Difficulty: ' + esc(item.difficulty) + ' · ' : '') +
      (item.time ? esc(item.time) : '') +
      (!primary ? ' · no verified link yet' : '') +
      '</span>' +
      '<div class="a2z-concept"><button type="button" class="a2z-concept__toggle" data-concept-toggle aria-expanded="false">Learn concept · ' + esc(conceptName) + '</button>' +
      '<div class="a2z-concept__panel" hidden>' +
      (concept && concept.summary ? '<p>' + esc(concept.summary) + '</p>' : '<p>Focusly has not verified a specific prerequisite explanation for this row yet.</p>') +
      (conceptVideo ? '<div data-video-id="' + esc(conceptVideo.videoId) + '" data-video-title="' + esc(conceptVideo.title) + '"></div>' +
        '<div class="a2z-concept__resources"><a class="btn btn--mini" href="https://www.youtube.com/watch?v=' + esc(conceptVideo.videoId) + '" target="_blank" rel="noopener noreferrer">Open ' + esc(conceptVideo.title) + ' · ' + esc(conceptVideo.creator) + '</a>' +
        '<button type="button" class="btn btn--mini" data-play-concept>Play here</button></div><div class="a2z-concept__player" data-concept-player hidden></div>' :
        '<p class="muted">' + esc((concept && concept.videoNote) || 'No verified Java-specific video is available for this concept.') + '</p>') +
      '</div></div>' +
      '<div class="a2z-problem-actions"><span class="pill">' + esc(rec.status === 'new' ? 'Not attempted' : rec.status === 'solved' ? 'Solved' : rec.status === 'revision' ? 'For revision' : 'Attempted') +
      (rec.attempts ? ' · ' + rec.attempts + ' attempt' + (rec.attempts === 1 ? '' : 's') : '') + '</span>' +
      '<button type="button" class="btn btn--mini" data-attempt>Log attempt</button>' +
      '<button type="button" class="btn btn--mini" data-revision>' + (rec.status === 'revision' ? 'Remove revision' : 'Mark for revision') + '</button>' +
      '<details class="a2z-notes"><summary>Personal notes</summary><textarea data-question-notes maxlength="2000" aria-label="Personal notes for ' + esc(item.title) + '" placeholder="Your approach, edge cases, or reminder…">' + esc(rec.notes) + '</textarea></details>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  /* -------------------------------------------------------------- lessons */
  function renderLessons() {
    const lessons = window.FLUTTER_LESSONS || [];
    const wrap = h('<div class="lessons"></div>');
    if (!lessons.length) { wrap.appendChild(h(emptyState('Lessons not loaded', 'data/roadmap-flutter.js is missing.'))); return wrap; }

    const s = st();
    let lastModule = null;

    lessons.forEach(l => {
      if (l.module !== lastModule) {
        lastModule = l.module;
        wrap.appendChild(h('<h3 class="group-title">' + esc(l.module) + '</h3>'));
      }

      const isDone = s.progress.lessons[l.id] === 'completed';
      const creator = 'Rivaan Ranawat';

      const card = h(
        '<article class="card lesson-card' + (isDone ? ' is-done' : '') + '">' +
        '<div class="card__head">' +
        '<span class="mono">' + esc(l.id.replace(/\D/g, '').padStart(2, '0')) + '</span>' +
        '<h3>' + esc(l.topic) + '</h3>' +
        '<span class="pill">' + esc(l.durationLabel || '') + '</span>' +
        '</div>' +
        '<p class="lesson-credit">' + esc(creator) + ' · timestamped course lesson</p>' +
        (l.description ? '<p class="muted">' + esc(l.description) + '</p>' : '') +
        '<details class="disc"><summary>What you will learn</summary>' +
        '<ul>' + (l.objectives || []).map(o => '<li>' + esc(o) + '</li>').join('') + '</ul>' +
        (l.practice && l.practice.length
          ? '<p class="disc__sub">Practice</p><ul>' + l.practice.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>'
          : '') +
        '</details>' +
        '<div class="lesson-card__actions"></div>' +
        '<div class="lesson-player" hidden></div>' +
        '<div class="lesson-notes"><label for="note-' + esc(l.id) + '">Your notes</label>' +
        '<textarea id="note-' + esc(l.id) + '" data-lesson-note="' + esc(l.id) + '" maxlength="10000" placeholder="Write the key idea, example, or question you want to remember…">' +
        esc((s.progress.lessonNotes || {})[l.id] || '') + '</textarea><small>Saved on this device · available to Focusly AI for this lesson</small></div>' +
        '</article>'
      );

      const actions = $('.lesson-card__actions', card);
      actions.appendChild(h('<button type="button" class="btn btn--primary" data-watch-lesson>▶ Play here · ' + esc(l.durationLabel || '') + '</button>'));
      actions.appendChild(h('<span class="chip">' + secToClock(l.startSec) + ' → ' + secToClock(l.endSec) + '</span>'));
      actions.appendChild(h('<button type="button" class="btn btn--ghost" data-lesson-ai>Ask Focusly AI</button>'));

      $('[data-watch-lesson]', actions).addEventListener('click', () => {
        const player = $('.lesson-player', card);
        if (!player.hidden) {
          player.hidden = true;
          player.innerHTML = '';
          $('[data-watch-lesson]', actions).textContent = '▶ Play here · ' + (l.durationLabel || '');
          return;
        }
        player.innerHTML = '<iframe title="' + esc(l.topic + ' · ' + creator) + '" src="https://www.youtube-nocookie.com/embed/' +
          encodeURIComponent(l.videoId) + '?start=' + Number(l.startSec || 0) + '&end=' + Number(l.endSec || 0) + '&autoplay=1&rel=0" ' +
          'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>';
        player.hidden = false;
        $('[data-watch-lesson]', actions).textContent = 'Close video';
      });

      $('[data-lesson-note]', card).addEventListener('input', e => {
        const value = e.target.value;
        store().update(state => { state.progress.lessonNotes[l.id] = value; });
      });

      $('[data-lesson-ai]', actions).addEventListener('click', () => {
        const notes = (st().progress.lessonNotes || {})[l.id] || '';
        if (window.FocuslyAI) {
          FocuslyAI.setContext({ route: 'course', track: 'flutter', tab: 'lessons', detail: 'Current Rivaan Ranawat lesson: ' + l.topic + '. Lesson description: ' + l.description + '. Timestamp ' + secToClock(l.startSec) + ' to ' + secToClock(l.endSec) + '. Learner notes: ' + (notes || '(none yet)') });
          FocuslyAI.open();
        }
      });

      const cb = h('<label class="check check--inline"><input type="checkbox"' + (isDone ? ' checked' : '') +
        '><span aria-hidden="true"></span><span>Completed</span></label>');
      $('input', cb).addEventListener('change', e => {
        if (e.target.checked) {
          award('lessonCompleted', 'Completed lesson: ' + l.topic);
          commit(() => { st().progress.lessons[l.id] = 'completed'; }, 'Lesson complete', 'ok');
        } else {
          commit(() => { delete st().progress.lessons[l.id]; }, 'Lesson reopened', 'info');
        }
        refresh();
      });
      actions.appendChild(cb);

      wrap.appendChild(card);
    });

    return wrap;
  }

  function secToClock(sec) {
    sec = Number(sec) || 0;
    const hrs = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const pad = n => String(n).padStart(2, '0');
    return hrs ? hrs + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s);
  }

  /* ------------------------------------------------------------- projects */
  function renderProjects() {
    const projects = window.FLUTTER_PROJECTS || [];
    const wrap = h('<div class="projects"></div>');
    if (!projects.length) { wrap.appendChild(h(emptyState('Projects not loaded', 'data/roadmap-flutter.js is missing.'))); return wrap; }

    const s = st();

    projects.forEach(p => {
      const isDone = s.progress.projects[p.id] === 'completed';
      const prereqs = p.prerequisites || [];
      const ready = prereqs.every(id => !!s.progress.topics[id]);
      const prereqDone = prereqs.filter(id => !!s.progress.topics[id]).length;

      const card = h(
        '<article class="card project-card' + (isDone ? ' is-done' : '') + (!ready ? ' is-locked' : '') + '">' +
        '<div class="card__head">' +
        '<span class="mono">' + String(p.number).padStart(2, '0') + '</span>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<span class="pill">' + esc(p.difficulty || '') + '</span>' +
        '</div>' +
        (p.description ? '<p class="muted">' + esc(p.description) + '</p>' : '') +
        (prereqs.length ? '<p class="project-card__gate" id="project-gate-' + esc(p.id) + '">' + (ready ? 'Prerequisites complete' : 'Prerequisites: ' + prereqDone + '/' + prereqs.length + ' roadmap topics complete') + '</p>' : '') +
        (p.build ? '<p><b>Build:</b> ' + esc(p.build) + '</p>' : '') +
        '<details class="disc"><summary>Plan, requirements &amp; checklist</summary>' +
        '<p class="disc__sub">Why this project</p><p>' + esc(p.why || '') + '</p>' +
        '<p class="disc__sub">Requirements</p><ul>' + (p.requirements || []).map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' +
        '<p class="disc__sub">Step plan</p><ol>' + (p.plan || []).map(r => '<li>' + esc(r) + '</li>').join('') + '</ol>' +
        (p.expectedUi ? '<p class="disc__sub">Expected UI</p><p>' + esc(p.expectedUi) + '</p>' : '') +
        (p.features && p.features.length ? '<p class="disc__sub">Features</p><ul>' + p.features.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' : '') +
        (p.technologies && p.technologies.length ? '<p class="disc__sub">Technologies</p><div class="concept__chips">' +
          p.technologies.map(r => '<span class="chip">' + esc(r) + '</span>').join('') + '</div>' : '') +
        (p.checklist && p.checklist.length ? '<p class="disc__sub">Definition of done</p><ul>' + p.checklist.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' : '') +
        (p.finalChallenge ? '<p class="disc__sub">Final challenge</p><p>' + esc(p.finalChallenge) + '</p>' : '') +
        (p.improvements && p.improvements.length ? '<p class="disc__sub">Make it better</p><ul>' + p.improvements.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' : '') +
        '</details>' +
        '<div class="lesson-card__actions"></div>' +
        '</article>'
      );

      const actions = $('.lesson-card__actions', card);

      const cb = h('<label class="check check--inline"><input type="checkbox"' + (isDone ? ' checked' : '') +
        (!ready && !isDone ? ' disabled aria-describedby="project-gate-' + esc(p.id) + '"' : '') +
        '><span aria-hidden="true"></span><span>Project shipped</span></label>');
      $('input', cb).addEventListener('change', e => {
        if (e.target.checked) {
          award('projectCompleted', 'Shipped project: ' + p.title);
          commit(() => { st().progress.projects[p.id] = 'completed'; }, 'Project shipped', 'ok');
        } else {
          commit(() => { delete st().progress.projects[p.id]; }, 'Project reopened', 'info');
        }
        refresh();
      });
      actions.appendChild(cb);

      wrap.appendChild(card);
    });

    return wrap;
  }

  /* --------------------------------------------------------------- quiz */
  function renderQuiz(track) {
    const wrap = h('<div class="quizzes"></div>');
    const byTrack = window.FOCUSLY_QUIZZES || {};
    const list = byTrack[track] || [];

    if (!list.length) {
      wrap.appendChild(h(emptyState('No quizzes published yet',
        'Quizzes for this track have not been added to data/quizzes.js yet.')));
      return wrap;
    }

    const s = st();
    const roadmap = (window.FOCUSLY_ROADMAPS || {})[track];

    list.forEach(q => {
      const rec = s.progress.quizzes[q.id];
      const n = (q.questions || []).length;
      const phase = roadmap && roadmap.phases.find(p => p.id === q.phaseId);
      const ready = !phase || (phase.topics || []).every(t => !!s.progress.topics[t.id]);
      const card = h(
        '<article class="card quiz-card">' +
        '<div class="card__head"><h3>' + esc(q.title) + '</h3>' +
        (rec
          ? '<span class="pill ' + (rec.score / rec.total >= 0.7 ? 'pill--ok' : 'pill--warn') + '">Best ' +
          rec.score + '/' + rec.total + '</span>'
          : '<span class="pill">' + plural(n, 'question') + '</span>') +
        '</div>' +
        (ready ? '' : '<p class="muted">Complete all topics in ' + esc(phase.title) + ' to unlock this checkpoint.</p>') +
        '<div class="lesson-card__actions">' +
        '<button class="btn btn--primary"' + (ready ? '' : ' disabled') + '>Start quiz</button>' +
        '</div>' +
        '</article>'
      );
      $('button', card).addEventListener('click', () => openQuiz(q, card, track));
      wrap.appendChild(card);
    });

    return wrap;
  }

  function openQuiz(q, card) {
    const questions = q.questions || [];
    if (!questions.length) { FV.toast('This quiz has no questions.', 'warn'); return; }

    const panel = h('<div class="quiz-run" role="dialog" aria-label="' + esc(q.title) + '"></div>');
    let idx = 0, score = 0;
    const answers = [];

    function paint() {
      const qn = questions[idx];
      const opts = qn.options || [];
      panel.innerHTML =
        '<div class="quiz-run__head">' +
        '<span class="mono">' + (idx + 1) + '/' + questions.length + '</span>' +
        '<h3>' + esc(q.title) + '</h3>' +
        '<button class="btn btn--mini" data-close>Exit</button>' +
        '</div>' +
        progressBar(idx, questions.length) +
        '<p class="quiz-run__q">' + esc(qn.prompt || qn.question || '') + '</p>' +
        '<div class="quiz-run__opts">' +
        opts.map((o, i) => '<button class="opt" data-i="' + i + '">' + esc(o) + '</button>').join('') +
        '</div>' +
        '<p class="quiz-run__fb" aria-live="polite"></p>';
    }

    function finish() {
      const ratio = score / questions.length;
      const passed = ratio >= G().QUIZ_PASS_RATIO;
      const xp = passed ? G().XP.quizPassed : 0;

      commit(s0 => {
        s0.progress.quizzes[q.id] = { score: score, total: questions.length, at: new Date().toISOString() };
      }, passed ? 'Quiz passed · +' + xp + ' XP' : 'Quiz recorded', passed ? 'ok' : 'info');
      if (xp) store().recordActivity('quizPassed', 'Passed quiz: ' + q.title, xp);

      panel.innerHTML =
        '<div class="quiz-run__head"><h3>Result</h3>' +
        '<button class="btn btn--mini" data-close>Close</button></div>' +
        '<div class="quiz-result">' +
        '<b>' + score + '/' + questions.length + '</b>' +
        '<span>' + Math.round(ratio * 100) + '% · ' + (passed ? 'passed (≥70%)' : 'below the 70% pass mark') + '</span>' +
        '<div class="quiz-review">' +
        questions.map((qq, i) => {
          const ok = answers[i] === qq.answer;
          return '<div class="quiz-review__item ' + (ok ? 'is-ok' : 'is-no') + '">' +
            '<b>' + (ok ? '✓' : '✗') + ' ' + esc(qq.prompt || '') + '</b>' +
            (ok ? '' : '<span>Correct answer: ' + esc((qq.options || [])[qq.answer] || '') + '</span>') +
            (qq.explanation ? '<span>' + esc(qq.explanation) + '</span>' : '') +
            '</div>';
        }).join('') +
        '</div>' +
        '<button class="btn btn--primary" data-close>Done</button>' +
        '</div>';
      refresh();
    }

    panel.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) { panel.remove(); refresh(); return; }
      const opt = e.target.closest('.opt');
      if (!opt) return;
      const qn = questions[idx];
      const i = Number(opt.getAttribute('data-i'));
      answers[idx] = i;
      const ok = i === qn.answer;
      if (ok) score++;
      $$('.opt', panel).forEach(b => { b.disabled = true; });
      opt.classList.add(ok ? 'is-right' : 'is-wrong');
      if (!ok && qn.answer != null && $$('.opt', panel)[qn.answer]) $$('.opt', panel)[qn.answer].classList.add('is-right');
      $('.quiz-run__fb', panel).textContent = (ok ? 'Correct. ' : 'Not quite. ') + (qn.explanation || '');
      setTimeout(() => {
        idx++;
        if (idx >= questions.length) finish(); else paint();
      }, 1400);
    });

    card.replaceWith(panel);
    paint();
  }

  /* ------------------------------------------------------- 15-day sprint */
  function renderSprint() {
    const data = (typeof FOCUSLY_DATA !== 'undefined') ? FOCUSLY_DATA : null;
    const wrap = h('<div class="sprint"></div>');
    if (!data || !data.dsa) { wrap.appendChild(h(emptyState('Sprint not loaded', 'data.js is missing.'))); return wrap; }

    const s = st();
    const activeDay = (s.ui.activeDay && s.ui.activeDay.dsa) || 1;

    wrap.appendChild(h(
      '<div class="notice"><b>15-Day Sprint</b> — the original Focusly plan, kept intact. ' +
      'Each day pairs a Kunal Kushwaha lecture with Striver A2Z practice tasks. ' +
      'Tick a task to record it; open a timestamp to jump into the lecture.</div>'
    ));

    data.dsa.days.forEach(day => {
      const tasks = day.tasks || [];
      const doneList = s.progress.tasks[day.day] || [];
      const doneN = tasks.filter((t, i) => taskDone(doneList, t, i)).length;
      const isActive = activeDay === day.day;

      const card = h(
        '<article class="card sprint-card' + (isActive ? ' is-active' : '') + '">' +
        '<div class="card__head">' +
        '<span class="pill' + (isActive ? ' pill--accent' : '') + '">Day ' + day.day + '</span>' +
        '<h3>' + esc(day.title) + '</h3>' +
        '<span class="mono">' + doneN + '/' + tasks.length + '</span>' +
        '</div>' +
        '<div class="sprint-card__body"></div>' +
        '</article>'
      );
      const body = $('.sprint-card__body', card);

      if (day.kunalTopic) body.appendChild(h('<p class="muted">' + esc(day.kunalTopic) +
        (day.duration ? ' · ' + esc(day.duration) : '') + '</p>'));

      if (day.videoId) {
        body.appendChild(h(
          '<div class="video">' +
          '<a class="video__link" target="_blank" rel="noopener noreferrer" href="' +
          esc('https://www.youtube.com/watch?v=' + day.videoId) + '">' +
          '<span class="video__play" aria-hidden="true">▶</span>' +
          '<span><b>Lecture</b><br><span class="mono">' + esc(day.videoId) + '</span></span>' +
          '</a></div>'
        ));
      }

      if (day.timeline && day.timeline.length) {
        const tl = h('<div class="timeline"></div>');
        day.timeline.forEach(ev => {
          tl.appendChild(h(
            '<button class="tl" data-t="' + esc(ev.time) + '">' +
            '<span class="tl__time mono">' + esc(ev.time) + '</span>' +
            '<span class="tl__label">' + esc(ev.label) + '</span>' +
            '</button>'
          ));
        });
        body.appendChild(tl);
        tl.addEventListener('click', e => {
          const b = e.target.closest('[data-t]');
          if (!b || !day.videoId) return;
          window.open('https://www.youtube.com/watch?v=' + day.videoId + '&t=' +
            clockToSec(b.getAttribute('data-t')) + 's', '_blank', 'noopener');
        });
      }

      const list = h('<ul class="task-list"></ul>');
      tasks.forEach((t, i) => {
        const checked = taskDone(doneList, t, i);
        const li = h(
          '<li class="task' + (checked ? ' is-done' : '') + '">' +
          checkbox(t.title, checked, ' data-day="' + day.day + '" data-idx="' + i + '"') +
          '<span class="task__text">' +
          (t.url
            ? '<a href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer"><b>' + esc(t.title) + '</b></a>'
            : '<b>' + esc(t.title) + '</b>') +
          (t.desc ? '<span class="task__desc">' + esc(t.desc) + '</span>' : '') +
          (t.platform ? '<span class="task__meta">' + esc(t.platform) +
            (t.difficulty ? ' · ' + esc(t.difficulty) : '') + '</span>' : '') +
          '</span>' +
          '</li>'
        );
        list.appendChild(li);
      });
      body.appendChild(list);

      const actions = h('<div class="sprint-card__actions"></div>');
      if (!isActive) {
        const b = h('<button class="btn btn--ghost">Set as active day</button>');
        b.addEventListener('click', () => {
          store().update(s0 => { s0.ui.activeDay.dsa = day.day; });
          FV.toast('Day ' + day.day + ' is now your active day', 'ok');
          refresh();
        });
        actions.appendChild(b);
      } else {
        actions.appendChild(h('<span class="pill pill--accent">Active</span>'));
      }
      body.appendChild(actions);

      card.addEventListener('change', e => {
        const cb = e.target.closest('input[data-day]');
        if (!cb) return;
        const d = Number(cb.getAttribute('data-day'));
        const i = Number(cb.getAttribute('data-idx'));
        const dayDef = data.dsa.days.find(x => x.day === d);
        const t = dayDef.tasks[i];
        commit(s0 => {
          const arr = s0.progress.tasks[d] || [];
          const key = t.id || i;
          const at = arr.indexOf(key);
          if (cb.checked && at < 0) arr.push(key);
          if (!cb.checked && at >= 0) arr.splice(at, 1);
          if (!cb.checked) { const atIdx = arr.indexOf(i); if (atIdx >= 0) arr.splice(atIdx, 1); }
          s0.progress.tasks[d] = arr;
        }, cb.checked ? 'Task checked' : 'Task unchecked', cb.checked ? 'ok' : 'info');

        if (cb.checked) {
          const all = data.dsa.days.find(x => x.day === d).tasks.every((tt, ii) =>
            taskDone((st().progress.tasks[d] || []), tt, ii));
          if (all) {
            award('sprintDayCompleted', 'Completed day ' + d);
            commit(() => { st().progress.sprintDays.dsa.push(d); }, 'Day ' + d + ' complete!', 'ok');
          }
        }
        refresh();
      });

      wrap.appendChild(card);
    });

    return wrap;
  }

  function taskDone(list, task, idx) {
    if (!list) return false;
    return list.indexOf(task && task.id ? task.id : idx) >= 0 || list.indexOf(idx) >= 0;
  }

  function clockToSec(t) {
    const p = String(t).split(':').map(Number);
    if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
    if (p.length === 2) return p[0] * 60 + p[1];
    return p[0] || 0;
  }

  /* ============================================================== PROFILE */
  FV.profile = function () {
    const s = st();
    const g = G();
    const root = h('<section class="view view--profile" aria-labelledby="prof-title"></section>');

    if (!s.user) {
      root.innerHTML = '<header class="view__head"><div>' +
        '<p class="eyebrow">Account</p><h1 id="prof-title" class="view__title">No profile yet</h1>' +
        '<p class="view__sub">Register to create your AIMERS profile.</p></div></header>' +
        '<button class="btn btn--primary" data-act="register">Register</button>';
      root.addEventListener('click', e => {
        if (e.target.closest('[data-act="register"]')) FV.emit('edit-registration', { step: 1 });
      });
      return root;
    }

    const dsa = g.roadmapStats(s, 'dsa');
    const fl = g.roadmapStats(s, 'flutter');
    const q = g.questionStats(s);
    const l = g.lessonStats(s);
    const p = g.projectStats(s);

    root.innerHTML =
      '<header class="view__head"><div>' +
      '<p class="eyebrow">Account</p>' +
      '<h1 id="prof-title" class="view__title">Profile</h1>' +
      '<p class="view__sub">Saved locally' + (s.persistence === 'cloud' ? ' and synced to your Supabase account' : ' · connect Supabase to continue across devices') + '</p>' +
      '</div></header>' +

      '<div class="prof-grid">' +

      '<article class="card prof-card">' +
      '<div class="prof-card__top">' +
      (s.user.photoDataUrl
        ? '<img class="avatar avatar--lg" src="' + esc(s.user.photoDataUrl) + '" alt="Your photo">' +
        '<button class="btn btn--mini" data-act="photo">Change photo</button>'
        : '<div class="avatar avatar--lg avatar--placeholder" aria-hidden="true">🎯</div>' +
        '<button class="btn btn--mini" data-act="photo">Add photo</button>') +
      '<div><b>' + esc(s.user.name || 'Unnamed') + '</b>' +
      '<p class="muted">' + esc(s.user.email || 'no email') + '</p>' +
      '<p class="mono muted">ID ' + esc(s.user.id || '') + '</p></div>' +
      '</div>' +
      '<div class="prof-card__goals">' +
      (s.user.goals || []).map(t => '<span class="chip chip--goal">' +
        esc(t === 'dsa' ? 'DSA with Java' : t === 'flutter' ? 'Flutter Development' : t) + '</span>').join('') +
      '</div>' +
      '<div class="prof-card__actions">' +
      '<button class="btn btn--ghost" data-act="goals">Change goals</button>' +
      '<button class="btn btn--ghost" data-act="sync">' + (s.persistence === 'cloud' ? 'Sync now' : 'Try cloud sync') + '</button>' +
      '<button class="btn btn--ghost" data-act="logout">Logout</button>' +
      '</div>' +
      '</article>' +

      '<article class="card">' +
      '<div class="card__head"><h2>Progress</h2></div>' +
      '<div class="stat-grid">' +
      statCard('⚡', s.gamification.xp, 'Total XP') +
      statCard('🔥', (s.gamification.streak.current || 0) + ' / ' + (s.gamification.streak.best || 0), 'Streak / best') +
      ((s.user.goals || []).indexOf('dsa') >= 0 ? statCard('📘', dsa.done + '/' + dsa.topics, 'DSA topics') : '') +
      ((s.user.goals || []).indexOf('flutter') >= 0 ? statCard('📱', fl.done + '/' + fl.topics, 'Flutter topics') : '') +
      ((s.user.goals || []).indexOf('dsa') >= 0 ? statCard('🎯', q.solved + '/' + q.total, 'Problems') : '') +
      ((s.user.goals || []).indexOf('flutter') >= 0 ? statCard('🧠', l.done + '/' + l.total + ' · ' + p.done + '/' + p.total, 'Lessons / projects') : '') +
      '</div>' +
      '</article>' +

      '<article class="card">' +
      '<div class="card__head"><h2>Your data</h2></div>' +
      '<p class="muted">Your progress and lesson notes are saved on this device. Connect a verified Supabase email account to sync your profile, progress and notes across devices. Cloud access is scoped to your signed-in account.</p>' +
      '<div class="prof-card__actions">' +
      '<button class="btn btn--ghost" data-act="export">Export JSON</button>' +
      '<button class="btn btn--ghost" data-act="import">Import JSON</button>' +
      '<button class="btn btn--ghost" data-act="replay">Replay intro</button>' +
      '<button class="btn btn--ghost" data-act="reset">Reset progress</button>' +
      '</div>' +
      '<input type="file" id="import-file" accept="application/json,.json" hidden>' +
      '</article>' +

      '<article class="card">' +
      '<div class="card__head"><h2>Cloud status</h2></div>' +
      '<p class="mono muted">provider: Supabase Auth + Postgres</p>' +
      '<p class="mono muted">persistence: ' + esc(s.persistence) + '</p>' +
      '<p class="muted">Connect with a one-time email link. Your data stays local if cloud settings have not been added to this deployment.</p>' +
      '</article>' +

      '</div>';

    root.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.getAttribute('data-act');

      if (act === 'photo' || act === 'goals') {
        FV.emit('edit-registration', { step: act === 'photo' ? 2 : 1 });
      } else if (act === 'export') {
        const blob = new Blob([store().exportJSON()], { type: 'application/json' });
        const a = D.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'focusly-progress-' + new Date().toISOString().slice(0, 10) + '.json';
        D.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        FV.toast('Progress exported', 'ok');
      } else if (act === 'import') {
        $('#import-file', root).click();
      } else if (act === 'replay') {
        if (window.FocuslyApp) FocuslyApp.replayIntro();
      } else if (act === 'logout') {
        if (window.FocuslyApp && FocuslyApp.logout) FocuslyApp.logout();
      } else if (act === 'reset') {
        if (D.confirm('Reset all Focusly progress on this device? This cannot be undone.')) {
          store().reset();
          FV.toast('Progress reset', 'warn');
          FV.emit('route', 'dashboard', {});
        }
      } else if (act === 'sync') {
        store().syncProfile().then(r => {
          if (r.ok) {
            FV.toast('Synced to your Supabase account', 'ok');
            refresh();
          } else if (r.reason === 'auth-required') {
            window.FocuslyCloud.connect(s.user.email).then(auth => {
              FV.toast(auth.ok ? 'Check your email for the secure sign-in link' :
                (auth.reason === 'supabase-not-configured' ? 'Supabase is not configured for this deployment yet' : 'Could not connect: ' + auth.reason), auth.ok ? 'info' : 'warn');
            });
          } else {
            FV.toast(r.reason === 'supabase-not-configured' ? 'Supabase is not configured for this deployment yet' :
              'Sync unavailable: ' + (r.reason || 'unknown') + '. Your changes are still saved locally.', 'warn');
          }
        });
      }
    });

    root.addEventListener('change', e => {
      if (e.target.id !== 'import-file') return;
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          store().importJSON(String(fr.result));
          FV.toast('Progress imported', 'ok');
          FV.emit('route', 'dashboard', {});
        } catch (err) {
          FV.toast('That file is not a valid Focusly export.', 'err');
        }
      };
      fr.readAsText(file);
    });

    return root;
  };

  /* =========================================================== CERTIFICATE */
  FV.certificate = function () {
    const s = st();
    const g = G();
    const root = h('<section class="view view--cert" aria-labelledby="cert-title"></section>');
    const goals = (s.user && s.user.goals) || [];

    if (!goals.length) {
      root.innerHTML = '<header class="view__head"><div>' +
        '<p class="eyebrow">Summit</p><h1 id="cert-title" class="view__title">Certificate of completion</h1>' +
        '<p class="view__sub">Choose a learning goal first.</p></div></header>';
      return root;
    }

    const eligible = goals.filter(t => g.isTrackComplete(s, t));

    root.innerHTML =
      '<header class="view__head"><div>' +
      '<p class="eyebrow">Summit</p>' +
      '<h1 id="cert-title" class="view__title">Certificate of completion</h1>' +
      '<p class="view__sub">Issued only after every criterion below is genuinely met on this device.</p>' +
      '</div></header>' +

      '<div class="cert-grid">' +

      goals.map(track => {
        const def = g.completion[track];
        if (!def) return '';
        const met = def.criteria.filter(c => c.met(s)).length;
        const ok = met === def.criteria.length;
        const issued = s.certificates[track];
        return (
          '<article class="card">' +
          '<div class="card__head"><h2>' + esc(track === 'dsa' ? 'DSA with Java' : 'Flutter Development') + '</h2>' +
          '<span class="pill ' + (ok ? 'pill--ok' : 'pill--warn') + '">' + met + '/' + def.criteria.length + ' met</span></div>' +
          '<ul class="criteria">' +
          def.criteria.map(c => '<li class="' + (c.met(s) ? 'is-ok' : '') + '">' +
            '<span aria-hidden="true">' + (c.met(s) ? '✓' : '○') + '</span>' + esc(c.label) + '</li>').join('') +
          '</ul>' +
          (ok
            ? (issued
              ? '<p class="muted">Issued ' + esc(String(issued.issuedAt).slice(0, 10)) +
                ' · ID <span class="mono">' + esc(issued.id) + '</span></p>'
              : '<button class="btn btn--primary" data-issue="' + track + '">Issue certificate</button>')
            : '<p class="muted">Complete every criterion above to unlock issuing.</p>') +
          '</article>'
        );
      }).join('') +

      '<article class="card card--cert-preview">' +
      '<div class="card__head"><h2>Preview</h2>' +
      (goals.some(t => s.certificates[t])
        ? '<span class="pill pill--ok">Issued</span>'
        : '<span class="pill pill--warn">Not issued</span>') +
      '</div>' +
      '<div class="cert-preview" id="cert-holder"><p class="muted">Rendering…</p></div>' +
      '<div class="prof-card__actions">' +
      '<button class="btn btn--primary" data-act="png"' + (goals.some(t => s.certificates[t]) ? '' : ' disabled') + '>Download PNG</button>' +
      '<button class="btn btn--ghost" data-act="pdf"' + (goals.some(t => s.certificates[t]) ? '' : ' disabled') + '>Download PDF</button>' +
      '<button class="btn btn--ghost" data-act="print"' + (goals.some(t => s.certificates[t]) ? '' : ' disabled') + '>Print</button>' +
      '</div>' +
      '</article>' +

      '<article class="card cert-disclaimer">' +
      '<h2>What this certificate means</h2>' +
      '<p>It records your own progress through Focusly\'s roadmaps on this device. It is <b>not an accredited ' +
      'qualification</b>, is not issued or endorsed by any university, employer or examining body, and must not be ' +
      'presented as formal proof of academic or professional competence. It is a personal record of work you did.</p>' +
      '</article>' +

      '</div>';

    let certCanvas = null;
    const trackForPreview = eligible[0] || goals[0];
    const issuedForPreview = s.certificates[trackForPreview];

    function paint() {
      if (!window.FocuslyCertificate) return;
      const data = {
        name: (s.user && s.user.name) || 'Focusly Learner',
        trackLabel: g.certificateTrackLabel(goals),
        issuedAt: (issuedForPreview && issuedForPreview.issuedAt) || new Date().toISOString(),
        certId: (issuedForPreview && issuedForPreview.id) || FocuslyCertificate.generateId(s.user && s.user.id, new Date().toISOString()),
        userId: s.user && s.user.id
      };
      FocuslyCertificate.render(data).then(cv => {
        certCanvas = cv;
        const holder = $('#cert-holder', root);
        if (holder) {
          holder.innerHTML = '';
          cv.className = 'cert-canvas';
          holder.appendChild(cv);
          if (!issuedForPreview) {
            holder.appendChild(h(
              '<div class="cert-stamp" role="note">' +
              '<b>PREVIEW ONLY</b><span>Not issued yet — meet every criterion above first.</span>' +
              '</div>'
            ));
          }
        }
      }).catch(err => {
        console.warn(err);
        const holder = $('#cert-holder', root);
        if (holder) holder.innerHTML = '<p class="muted">Preview unavailable in this browser.</p>';
      });
    }
    paint();

    root.addEventListener('click', e => {
      const issue = e.target.closest('[data-issue]');
      if (issue) {
        const track = issue.getAttribute('data-issue');
        if (!g.isTrackComplete(st(), track)) { FV.toast('Criteria not met yet.', 'warn'); return; }
        const at = new Date().toISOString();
        commit(s0 => {
          s0.certificates[track] = {
            id: FocuslyCertificate.generateId(s0.user && s0.user.id, at),
            issuedAt: at,
            trackLabel: g.certificateTrackLabel(s0.user.goals || [])
          };
        }, 'Certificate issued', 'ok');
        FV.emit('route', 'certificate', {});
        return;
      }

      const b = e.target.closest('[data-act]');
      if (!b || !certCanvas || !window.FocuslyCertificate) return;
      const act = b.getAttribute('data-act');
      try {
        if (act === 'png') FocuslyCertificate.downloadPNG(certCanvas);
        else if (act === 'pdf') FocuslyCertificate.downloadPDF(certCanvas);
        else if (act === 'print') FocuslyCertificate.print(certCanvas, 'Focusly Certificate');
      } catch (err) {
        console.warn(err);
        FV.toast('Could not produce the certificate file.', 'err');
      }
    });

    return root;
  };

  /* ================================================================ ROUTER */
  FV.render = function (name, params) {
    params = params || {};
    let node;
    switch (name) {
      case 'course': node = FV.course(params); break;
      case 'profile': node = FV.profile(); break;
      case 'certificate': node = FV.certificate(); break;
      case 'dashboard':
      default: node = FV.dashboard(); break;
    }
    if (window.FocuslyBackgrounds && node) {
      const collection = name === 'course' ? (params.track === 'flutter' ? 'flutter' : 'dsa') : 'journey';
      window.FocuslyBackgrounds.mount(node, collection);
    }
    return node;
  };

  window.FocuslyViews = FV;
})();
