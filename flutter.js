/* ============================================================================
   FOCUSLY · flutter.js
   Complete Flutter Development Learning Track:
   - Dashboard + Study Pace Calculator + 8-Module Roadmap + 33 Videos + 17 Projects
   - Module -> Section -> Subtopic Navigation with Module Gating
   - Official Documentation Theory Experience (dart.dev / docs.flutter.dev)
   - Flutter Learning Room (YouTube IFrame API Segmentation + Supabase Notes)
   - Project Milestones, GitHub Link & Completion (focusly.flutter_progress)
   - Module-End Assessments (70% pass, Explanations, Weak Concepts, Retakes)
   Primary Data Source: data/flutter-catalog.json
   ========================================================================== */
(function () {
  'use strict';

  const FL = {};
  let catalogPromise = null;
  let cachedCatalog = null;
  let recordsCache = {};
  let stateCache = { projects: {}, quizzes: {} };
  let loaded = false;
  let activeYtPlayer = null;
  let segmentMonitor = null;

  function cleanupPlayer() {
    if (segmentMonitor) { clearInterval(segmentMonitor); segmentMonitor = null; }
    if (activeYtPlayer) { try { activeYtPlayer.destroy(); } catch (_) {} activeYtPlayer = null; }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function navTo(path) {
    if (window.FocuslyApp && FocuslyApp.goPath) FocuslyApp.goPath(path);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h > 0 ? h + ':' + String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0')
      : String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function loadCatalog() {
    if (cachedCatalog) return Promise.resolve(cachedCatalog);
    if (!catalogPromise) {
      catalogPromise = fetch('/data/flutter-catalog.json', { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('Failed to load Flutter catalog'); return r.json(); })
        .then(function (j) { cachedCatalog = j; return j; });
    }
    return catalogPromise;
  }

  async function ensureLoaded(force) {
    if (loaded && !force) return { records: recordsCache, state: stateCache };
    const Cloud = window.FocuslyCloud;
    if (Cloud) {
      const [lRes, sRes] = await Promise.all([
        Cloud.loadLessonRecords ? Cloud.loadLessonRecords('flutter') : Promise.resolve({ ok: false }),
        Cloud.loadFlutterState ? Cloud.loadFlutterState() : Promise.resolve({ ok: false })
      ]);
      if (lRes && lRes.ok) recordsCache = lRes.records || {};
      if (sRes && sRes.ok) stateCache = { projects: sRes.projects || {}, quizzes: sRes.quizzes || {} };
      loaded = true;
    }
    return { records: recordsCache, state: stateCache };
  }

  function findSubtopic(catalog, id) {
    for (const m of catalog.modules) {
      for (const s of m.sections) {
        for (const t of s.subtopics) {
          if (t.id === id) return { mod: m, sec: s, topic: t };
        }
      }
    }
    return null;
  }

  function computeAnalytics(catalog, records, state) {
    let totalTopics = 0, completedTopics = 0, completedModules = 0;
    let unlocked = true;
    const modStats = catalog.modules.map(function (m) {
      let mTotal = 0, mDone = 0;
      const secStats = m.sections.map(function (s) {
        let sTotal = s.subtopics.length, sDone = 0;
        s.subtopics.forEach(function (t) {
          mTotal++; totalTopics++;
          if (records[t.id] && records[t.id].status === 'completed') { sDone++; mDone++; completedTopics++; }
        });
        return { title: s.title, total: sTotal, completed: sDone, pct: sTotal ? Math.round((sDone / sTotal) * 100) : 0 };
      });
      const quiz = (state.quizzes && state.quizzes[m.slug]) || { passed: false, bestScore: null, attempts: [], weakConcepts: [] };
      const isModUnlocked = unlocked;
      const isModCompleted = mDone === mTotal && !!quiz.passed;
      unlocked = isModCompleted;
      if (isModCompleted) completedModules++;
      return {
        order: m.order, slug: m.slug, name: m.name, focus: m.focus, accent: m.accent,
        total: mTotal, completed: mDone, pct: mTotal ? Math.round((mDone / mTotal) * 100) : 0,
        unlocked: isModUnlocked, completedModule: isModCompleted, quiz: quiz, sections: secStats
      };
    });

    const projectsDone = catalog.projects.filter(function (p) {
      return state.projects && state.projects[p.id] && state.projects[p.id].completed;
    }).length;

    const currentMod = modStats.find(function (m) { return m.unlocked && !m.completedModule; }) || modStats[modStats.length - 1];
    let nextTopic = null;
    if (currentMod) {
      const mObj = catalog.modules.find(function (x) { return x.slug === currentMod.slug; });
      if (mObj) {
        outer: for (const s of mObj.sections) {
          for (const t of s.subtopics) {
            if (!(records[t.id] && records[t.id].status === 'completed')) { nextTopic = t; break outer; }
          }
        }
      }
    }

    return {
      totalTopics, completedTopics,
      overallPct: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
      totalModules: catalog.modules.length, completedModules,
      totalProjects: catalog.projects.length, projectsDone,
      currentMod, nextTopic, modules: modStats
    };
  }

  async function setTopicStatus(topic, mod, nextStatus) {
    const prev = recordsCache[topic.id] ? { ...recordsCache[topic.id] } : { status: 'not_started', notes: '' };
    recordsCache[topic.id] = { status: nextStatus, notes: prev.notes || '', completed_at: nextStatus === 'completed' ? new Date().toISOString() : null };
    if (window.FocuslyCloud && FocuslyCloud.setLessonStatus) {
      const res = await FocuslyCloud.setLessonStatus('flutter', topic.id, nextStatus);
      if (!res || !res.ok) { recordsCache[topic.id] = prev; return res; }
      if (FocuslyCloud.logActivity) {
        FocuslyCloud.logActivity({
          type: nextStatus === 'completed' ? 'flutter_topic_completed' : 'flutter_topic_undone',
          label: (nextStatus === 'completed' ? 'Completed "' : 'Unmarked "') + topic.title + '"',
          moduleName: mod.name, moduleSlug: mod.slug
        });
      }
      return { ok: true };
    }
    return { ok: false };
  }

  /* ==============================================================
     1. FLUTTER DASHBOARD (/flutter)
     ============================================================== */
  FL.renderDashboard = async function (container) {
    cleanupPlayer();
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading Flutter Development Track…</p></section>';
    try {
      const [catalog, data] = await Promise.all([loadCatalog(), ensureLoaded()]);
      const stats = computeAnalytics(catalog, data.records, data.state);
      let dailyHours = 2;

      function paceHtml(hrs) {
        const coreVideo = catalog.summary.must_watch_hours;
        const totalVideo = catalog.summary.total_video_hours;
        const mult = catalog.summary.practice_multiplier;
        const coreTotal = (coreVideo * mult).toFixed(1);
        const fullTotal = (totalVideo * mult).toFixed(1);
        const coreDays = Math.ceil((coreVideo * mult) / hrs);
        const fullDays = Math.ceil((totalVideo * mult) / hrs);
        return '' +
          '<div class="fl-pace-grid">' +
          '  <div><span>Must-Watch Video</span><b>' + coreVideo + ' hrs</b></div>' +
          '  <div><span>Est. Coding + Practice (1.5x)</span><b>' + coreTotal + ' hrs</b></div>' +
          '  <div><span>Core Track Estimate</span><b>' + coreDays + ' days (' + (coreDays / 7).toFixed(1) + ' wks)</b></div>' +
          '  <div><span>Full 33-Video Estimate (' + fullTotal + ' hrs)</span><b>' + fullDays + ' days (' + (fullDays / 7).toFixed(1) + ' wks)</b></div>' +
          '</div>';
      }

      const modCards = stats.modules.map(function (m, idx) {
        const assessBadge = m.quiz.passed ? 'Passed (' + m.quiz.bestScore + '%)'
          : (m.quiz.attempts && m.quiz.attempts.length ? 'Retry (' + m.quiz.bestScore + '%)' : 'Assessment Ready');
        return '' +
          '<div class="dsa-node-wrap">' +
          '  <button type="button" class="dsa-module-card' + (m.unlocked ? '' : ' is-locked') + '" data-fl-mod="' + esc(m.slug) + '" style="--mod-accent:' + esc(m.accent) + '">' +
          '    <div class="dsa-module-top">' +
          '      <span class="dsa-module-num">MODULE ' + String(m.order).padStart(2, '0') + '</span>' +
          '      <span class="dsa-module-subs">' + (m.unlocked ? (m.completedModule ? 'Completed ✓' : 'Unlocked') : 'Locked 🔒') + '</span>' +
          '    </div>' +
          '    <h2 class="dsa-module-title">' + esc(m.name) + '</h2>' +
          '    <p class="fl-mod-focus">' + esc(m.focus) + '</p>' +
          '    <div class="dsa-mod-prog">' +
          '      <div class="dsa-mod-prog-bar"><span style="width:' + m.pct + '%;background:' + esc(m.accent) + '"></span></div>' +
          '      <span class="dsa-mod-prog-txt">' + m.completed + ' / ' + m.total + ' topics · ' + assessBadge + '</span>' +
          '    </div>' +
          '  </button>' +
          (idx < stats.modules.length - 1 ? '<div class="dsa-arrow" aria-hidden="true">→</div>' : '') +
          '</div>';
      }).join('');

      const projCards = catalog.projects.map(function (p) {
        const pState = (data.state.projects && data.state.projects[p.id]) || {};
        return '' +
          '<button type="button" class="fl-proj-card' + (pState.completed ? ' is-done' : '') + '" data-fl-proj="' + esc(p.id) + '">' +
          '  <div class="fl-proj-top"><span>Project #' + p.num + ' · ' + esc(p.difficulty) + '</span><span>' + (pState.completed ? 'Completed ✓' : p.durationHrs + ' hrs') + '</span></div>' +
          '  <h3>' + esc(p.name) + '</h3>' +
          '  <p>' + esc(p.stateMgmt) + ' · ' + esc(p.backend) + '</p>' +
          '</button>';
      }).join('');

      container.innerHTML =
        '<section class="dsa-shell fl-dash" aria-label="Flutter Development Track">' +
        '  <header class="dsa-header">' +
        '    <button type="button" class="dsa-back-btn" id="fl-back-mountain">← Back to Mountain</button>' +
        '    <span class="dsa-eyebrow">RIVAAN RANAWAT FLUTTER MASTERY · 8 MODULES · 33 VIDEOS · 17 PROJECTS</span>' +
        '    <h1 class="dsa-title">Flutter Development Track</h1>' +
        '    <p class="dsa-subtitle">Theory from official Dart &amp; Flutter docs, segmented YouTube lectures, real-world projects, and gated module assessments.</p>' +
        '  </header>' +
        '  <div class="fl-summary-grid">' +
        '    <div class="prof-kpi"><b>' + stats.overallPct + '%</b><span>Overall Flutter (' + stats.completedTopics + '/' + stats.totalTopics + ' topics)</span></div>' +
        '    <div class="prof-kpi"><b>' + stats.completedModules + ' / ' + stats.totalModules + '</b><span>Modules Passed</span></div>' +
        '    <div class="prof-kpi"><b>' + stats.projectsDone + ' / ' + stats.totalProjects + '</b><span>Portfolio Projects</span></div>' +
        '    <div class="prof-kpi"><b>' + (stats.currentMod ? 'Module ' + stats.currentMod.order : 'Done') + '</b><span>' + (stats.nextTopic ? esc(stats.nextTopic.title) : 'All topics complete') + '</span></div>' +
        '  </div>' +
        (stats.nextTopic ? '<div class="fl-continue-bar"><button type="button" class="btn btn--primary" id="fl-continue-btn">Continue Learning: ' + esc(stats.nextTopic.title) + ' →</button></div>' : '') +
        '  <section class="fl-pace-card">' +
        '    <div class="fl-pace-head"><div><span class="dsa-eyebrow">STUDY PACE CALCULATOR (ESTIMATE ONLY)</span><h2>Plan Your Daily Commitment</h2></div>' +
        '      <div class="prof-filter-pills" id="fl-pace-btns">' +
        [1, 2, 3, 4, 5].map(function (h) { return '<button type="button" class="prof-filter' + (h === 2 ? ' is-active' : '') + '" data-hrs="' + h + '">' + h + ' hr/day</button>'; }).join('') +
        '      </div></div>' +
        '    <div id="fl-pace-out">' + paceHtml(dailyHours) + '</div>' +
        '  </section>' +
        '  <h2 class="fl-section-heading">8-Module Learning Roadmap</h2>' +
        '  <div class="dsa-roadmap-grid">' + modCards + '</div>' +
        '  <h2 class="fl-section-heading">17 Real-World Portfolio Projects</h2>' +
        '  <div class="fl-proj-grid">' + projCards + '</div>' +
        '</section>';

      container.querySelector('#fl-back-mountain').addEventListener('click', function () { navTo('/dashboard'); });
      const contBtn = container.querySelector('#fl-continue-btn');
      if (contBtn && stats.nextTopic) {
        contBtn.addEventListener('click', function () { navTo('/flutter/theory/' + stats.nextTopic.id); });
      }
      container.querySelector('#fl-pace-btns').addEventListener('click', function (e) {
        const b = e.target.closest('[data-hrs]');
        if (!b) return;
        dailyHours = Number(b.getAttribute('data-hrs')) || 2;
        Array.prototype.forEach.call(container.querySelectorAll('[data-hrs]'), function (el) { el.classList.toggle('is-active', el === b); });
        container.querySelector('#fl-pace-out').innerHTML = paceHtml(dailyHours);
      });
      container.addEventListener('click', function (e) {
        const mBtn = e.target.closest('[data-fl-mod]');
        if (mBtn) { navTo('/flutter/module/' + mBtn.getAttribute('data-fl-mod')); return; }
        const pBtn = e.target.closest('[data-fl-proj]');
        if (pBtn) navTo('/flutter/project/' + pBtn.getAttribute('data-fl-proj'));
      });
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  /* ==============================================================
     2. MODULE DETAIL (/flutter/module/<slug>)
     ============================================================== */
  FL.renderModule = async function (container, slug) {
    cleanupPlayer();
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading Flutter module…</p></section>';
    try {
      const [catalog, data] = await Promise.all([loadCatalog(), ensureLoaded()]);
      const stats = computeAnalytics(catalog, data.records, data.state);
      const modStat = stats.modules.find(function (m) { return m.slug === slug; }) || stats.modules[0];
      const mod = catalog.modules.find(function (m) { return m.slug === modStat.slug; });
      if (!modStat.unlocked) {
        container.innerHTML =
          '<section class="dsa-shell"><button type="button" class="dsa-back-btn" id="fl-back-dash">← Back to Flutter Track</button>' +
          '<div class="dsa-info-card"><h1>Module Locked 🔒</h1><p>Complete all topics and pass the Module ' + (mod.order - 1) + ' Assessment (70%+) to unlock <b>' + esc(mod.name) + '</b>.</p></div></section>';
        container.querySelector('#fl-back-dash').addEventListener('click', function () { navTo('/flutter'); });
        return;
      }

      const modProjects = catalog.projects.filter(function (p) { return p.moduleOrder === mod.order; });

      function paint() {
        const sectionsHtml = mod.sections.map(function (sec, sIdx) {
          const rows = sec.subtopics.map(function (t) {
            const rec = recordsCache[t.id] || {};
            const done = rec.status === 'completed';
            return '' +
              '<li class="dsa-item-row">' +
              '  <div class="dsa-item-main">' +
              '    <button type="button" class="dsa-check-btn' + (done ? ' is-done' : '') + '" data-fl-toggle="' + esc(t.id) + '">' + (done ? '✓' : '') + '</button>' +
              '    <span class="dsa-type-badge dsa-type-badge--theory">' + esc(t.priority.toUpperCase()) + '</span>' +
              '    <button type="button" class="dsa-item-link dsa-item-link--btn' + (done ? ' is-done' : '') + '" data-fl-theory="' + esc(t.id) + '">' + esc(t.title) + '</button>' +
              '  </div>' +
              '  <div class="dsa-item-actions">' +
              '    <button type="button" class="dsa-room-btn" data-fl-theory="' + esc(t.id) + '">Theory</button>' +
              '    <button type="button" class="dsa-room-btn' + (rec.notes ? ' has-note' : '') + '" data-fl-room="' + esc(t.id) + '">' + (rec.notes ? 'Room •' : 'Room') + '</button>' +
              '  </div>' +
              '</li>';
          }).join('');
          return '<section class="dsa-subsection"><header class="dsa-sub-head"><h2>' + mod.order + '.' + (sIdx + 1) + ' ' + esc(sec.title) + '</h2><span class="dsa-sub-count">' + sec.subtopics.length + ' topics</span></header><ul class="dsa-item-list">' + rows + '</ul></section>';
        }).join('');

        const projHtml = modProjects.length
          ? '<section class="dsa-subsection"><header class="dsa-sub-head"><h2>Module Projects</h2><span class="dsa-sub-count">' + modProjects.length + ' apps</span></header><div class="fl-mod-projs">' +
            modProjects.map(function (p) {
              const pSt = (stateCache.projects && stateCache.projects[p.id]) || {};
              return '<button type="button" class="fl-proj-card' + (pSt.completed ? ' is-done' : '') + '" data-fl-proj="' + esc(p.id) + '"><b>' + esc(p.name) + '</b><span>' + esc(p.difficulty) + ' · ' + (pSt.completed ? 'Completed ✓' : p.durationHrs + ' hrs') + '</span></button>';
            }).join('') + '</div></section>'
          : '';

        const q = (stateCache.quizzes && stateCache.quizzes[mod.slug]) || {};
        container.innerHTML =
          '<section class="dsa-shell">' +
          '  <header class="dsa-header">' +
          '    <button type="button" class="dsa-back-btn" id="fl-back-dash">← Flutter Track</button>' +
          '    <span class="dsa-eyebrow" style="color:' + esc(mod.accent) + '">MODULE ' + String(mod.order).padStart(2, '0') + ' · ' + modStat.completed + '/' + modStat.total + ' TOPICS</span>' +
          '    <h1 class="dsa-title">' + esc(mod.name) + '</h1>' +
          '    <p class="dsa-subtitle">' + esc(mod.focus) + '</p>' +
          '  </header>' +
          '  <div class="dsa-subsections">' + sectionsHtml + projHtml +
          '    <section class="dsa-info-card fl-assess-banner">' +
          '      <div><span class="dsa-eyebrow">MODULE COMPLETION GATE (70% PASSING SCORE)</span><h2>Module ' + mod.order + ' Assessment</h2>' +
          '      <p>' + (q.passed ? 'Passed with best score ' + q.bestScore + '%! Next module is unlocked.' : 'Complete topics and pass this assessment to unlock Module ' + (mod.order + 1) + '.') + '</p></div>' +
          '      <button type="button" class="btn btn--primary" id="fl-start-assess">' + (q.passed ? 'Retake Assessment' : 'Start Assessment →') + '</button>' +
          '    </section>' +
          '  </div>' +
          '</section>';

        container.querySelector('#fl-back-dash').addEventListener('click', function () { navTo('/flutter'); });
        container.querySelector('#fl-start-assess').addEventListener('click', function () { navTo('/flutter/assessment/' + mod.slug); });
      }
      paint();

      container.addEventListener('click', async function (e) {
        const th = e.target.closest('[data-fl-theory]');
        if (th) { navTo('/flutter/theory/' + th.getAttribute('data-fl-theory')); return; }
        const rm = e.target.closest('[data-fl-room]');
        if (rm) { navTo('/flutter/room/' + rm.getAttribute('data-fl-room')); return; }
        const pr = e.target.closest('[data-fl-proj]');
        if (pr) { navTo('/flutter/project/' + pr.getAttribute('data-fl-proj')); return; }
        const tg = e.target.closest('[data-fl-toggle]');
        if (tg) {
          const found = findSubtopic(catalog, tg.getAttribute('data-fl-toggle'));
          if (!found) return;
          const cur = (recordsCache[found.topic.id] && recordsCache[found.topic.id].status) || 'not_started';
          await setTopicStatus(found.topic, found.mod, cur === 'completed' ? 'not_started' : 'completed');
          paint();
        }
      });
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  /* ==============================================================
     3. THEORY EXPERIENCE (/flutter/theory/<id>)
     ============================================================== */
  FL.renderTheory = async function (container, topicId) {
    cleanupPlayer();
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading Official Theory…</p></section>';
    try {
      const [catalog, data] = await Promise.all([loadCatalog(), ensureLoaded()]);
      const found = findSubtopic(catalog, topicId);
      if (!found) throw new Error('Subtopic not found.');
      const { mod, sec, topic } = found;
      const th = topic.theory;
      const done = !!(data.records[topic.id] && data.records[topic.id].status === 'completed');

      container.innerHTML =
        '<section class="dsa-shell fl-theory-page">' +
        '  <div class="dsa-room-breadcrumb">' +
        '    <button type="button" class="dsa-back-btn" id="fl-th-back">← ' + esc(mod.name) + '</button>' +
        '    <button type="button" class="btn btn--mini btn--primary" id="fl-th-room">Open Learning Room (Video &amp; Notes) →</button>' +
        '  </div>' +
        '  <article class="dsa-info-card fl-theory-card">' +
        '    <span class="dsa-eyebrow">' + esc(mod.name) + ' · ' + esc(sec.title) + ' · EXCEL STEP #' + topic.excelStep + '</span>' +
        '    <h1 class="dsa-title">' + esc(topic.title) + '</h1>' +
        '    <h3>Learning Objectives</h3><ul>' + th.objectives.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' +
        '    <h3>Concept Explanation</h3><p>' + esc(th.explanation) + '</p>' +
        '    <h3>Important Terminology</h3><ul>' + th.terminology.map(function (x) { return '<li><b>' + esc(x.term) + ':</b> ' + esc(x.def) + '</li>'; }).join('') + '</ul>' +
        '    <h3>How It Works Internally</h3><p>' + esc(th.internals) + '</p>' +
        '    <h3>Code Example</h3><pre class="fl-code-block"><code>' + esc(th.code_example) + '</code></pre>' +
        '    <h3>Code Explanation</h3><p>' + esc(th.code_explanation) + '</p>' +
        '    <h3>Practical Use Cases</h3><ul>' + th.use_cases.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>' +
        '    <h3>Common Mistakes</h3><ul>' + th.common_mistakes.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' +
        '    <h3>Key Takeaways</h3><ul>' + th.takeaways.map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') + '</ul>' +
        '    <div class="dsa-room-links" style="margin-top:18px">' +
        '      <a class="btn btn--primary" href="' + esc(th.doc_url) + '" target="_blank" rel="noopener noreferrer">Official Documentation ↗</a>' +
        '      <button type="button" class="btn btn--mini" id="fl-th-complete">' + (done ? 'Completed ✓ (Undo)' : 'Mark Topic Completed ✓') + '</button>' +
        '    </div>' +
        '  </article>' +
        '</section>';

      container.querySelector('#fl-th-back').addEventListener('click', function () { navTo('/flutter/module/' + mod.slug); });
      container.querySelector('#fl-th-room').addEventListener('click', function () { navTo('/flutter/room/' + topic.id); });
      container.querySelector('#fl-th-complete').addEventListener('click', async function (e) {
        const cur = (recordsCache[topic.id] && recordsCache[topic.id].status) || 'not_started';
        const next = cur === 'completed' ? 'not_started' : 'completed';
        const res = await setTopicStatus(topic, mod, next);
        if (res && res.ok) e.target.textContent = next === 'completed' ? 'Completed ✓ (Undo)' : 'Mark Topic Completed ✓';
      });
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  /* ==============================================================
     4. FLUTTER LEARNING ROOM (/flutter/room/<id>)
     ============================================================== */
  FL.renderLearningRoom = async function (container, topicId) {
    cleanupPlayer();
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Opening Flutter Learning Room…</p></section>';
    try {
      const [catalog, data] = await Promise.all([loadCatalog(), ensureLoaded()]);
      const found = findSubtopic(catalog, topicId);
      if (!found) throw new Error('Subtopic not found.');
      const { mod, sec, topic } = found;
      const vid = topic.video;
      const rec = data.records[topic.id] || {};
      let isFullscreen = false;
      let saveTimer = null;

      const segLabel = vid.verified && vid.endSeconds
        ? 'Verified Segment: <b>' + formatTime(vid.startSeconds) + ' – ' + formatTime(vid.endSeconds) + '</b>'
        : 'Unverified end boundary — full lecture available (starts at ' + formatTime(vid.startSeconds || 0) + ')';

      container.innerHTML =
        '<section class="dsa-shell dsa-room-page">' +
        '  <div class="dsa-room-breadcrumb">' +
        '    <button type="button" class="dsa-back-btn" id="fl-rm-back">← ' + esc(mod.name) + '</button>' +
        '    <button type="button" class="dsa-back-btn" id="fl-rm-theory">Read Official Theory</button>' +
        '  </div>' +
        '  <div class="dsa-room-split">' +
        '    <div class="dsa-room-left">' +
        '      <div class="dsa-info-card">' +
        '        <span class="dsa-eyebrow">' + esc(mod.name) + ' · ' + esc(sec.title) + ' · ' + esc(topic.priority) + '</span>' +
        '        <h1 class="dsa-room-title">' + esc(topic.title) + '</h1>' +
        '        <div class="dsa-room-links">' +
        '          <a class="btn btn--mini" href="' + esc(topic.theory.doc_url) + '" target="_blank" rel="noopener noreferrer">Official Docs ↗</a>' +
        '          <button type="button" class="btn btn--mini btn--primary" id="fl-rm-complete">' + (rec.status === 'completed' ? 'Completed ✓ (Undo)' : 'Mark Completed ✓') + '</button>' +
        '        </div>' +
        '      </div>' +
        '      <div class="dsa-player-card" id="fl-player-card">' +
        '        <div class="dsa-player-toolbar">' +
        '          <div><span class="dsa-inst-badge">Rivaan Ranawat</span><span class="dsa-vid-title">' + esc(vid.title) + '</span><div class="dsa-seg-meta">' + segLabel + '</div></div>' +
        '          <button type="button" class="btn btn--mini" id="fl-toggle-fs">Fullscreen Mode</button>' +
        '        </div>' +
        '        <div class="dsa-iframe-wrap">' +
        '          <div id="fl-yt-host"></div>' +
        '          <div class="dsa-seg-overlay" id="fl-seg-overlay" hidden>' +
        '            <p class="dsa-seg-done-title">Segment Completed</p>' +
        '            <p class="dsa-seg-done-sub">Replay this segment or manually mark the topic completed when ready.</p>' +
        '            <button type="button" class="btn btn--primary" id="fl-seg-replay">Replay Segment</button>' +
        '          </div>' +
        '        </div>' +
        '      </div>' +
        '    </div>' +
        '    <div class="dsa-room-right">' +
        '      <aside class="dsa-notes-card">' +
        '        <div class="dsa-notes-head"><div><span class="dsa-eyebrow">PERSONAL NOTES</span><h2>Flutter Notes</h2></div><span class="dsa-notes-status" id="fl-notes-status">' + (rec.notes ? 'Loaded from Supabase' : 'Ready') + '</span></div>' +
        '        <textarea id="fl-notes-txt" class="dsa-notes-textarea" placeholder="Write Dart/Flutter snippets, architecture notes, and commands…">' + esc(rec.notes || '') + '</textarea>' +
        '        <div class="dsa-notes-actions">' +
        '          <button type="button" class="btn btn--primary" id="fl-notes-save">Save Notes</button>' +
        '          <button type="button" class="btn btn--mini dsa-notes-del" id="fl-notes-del">Delete Notes</button>' +
        '        </div>' +
        '      </aside>' +
        '    </div>' +
        '  </div>' +
        '</section>';

      container.querySelector('#fl-rm-back').addEventListener('click', function () { navTo('/flutter/module/' + mod.slug); });
      container.querySelector('#fl-rm-theory').addEventListener('click', function () { navTo('/flutter/theory/' + topic.id); });
      container.querySelector('#fl-toggle-fs').addEventListener('click', function (e) {
        isFullscreen = !isFullscreen;
        container.querySelector('#fl-player-card').classList.toggle('is-fullscreen', isFullscreen);
        e.target.textContent = isFullscreen ? 'Compact Mode' : 'Fullscreen Mode';
      });
      container.querySelector('#fl-rm-complete').addEventListener('click', async function (e) {
        const cur = (recordsCache[topic.id] && recordsCache[topic.id].status) || 'not_started';
        const next = cur === 'completed' ? 'not_started' : 'completed';
        const res = await setTopicStatus(topic, mod, next);
        if (res && res.ok) e.target.textContent = next === 'completed' ? 'Completed ✓ (Undo)' : 'Mark Completed ✓';
      });

      // Notes persistence on focusly.lessons (track='flutter')
      const ta = container.querySelector('#fl-notes-txt');
      const stEl = container.querySelector('#fl-notes-status');
      async function saveNotes(txt) {
        stEl.textContent = 'Saving…';
        const curSt = (recordsCache[topic.id] && recordsCache[topic.id].status) || 'not_started';
        if (window.FocuslyCloud && FocuslyCloud.saveLessonNote) {
          const res = await FocuslyCloud.saveLessonNote('flutter', topic.id, txt, curSt);
          if (res && res.ok) {
            recordsCache[topic.id] = { status: curSt, notes: txt };
            stEl.textContent = txt ? 'Saved to Supabase ✓' : 'Notes cleared';
            return;
          }
        }
        stEl.textContent = 'Save failed';
      }
      ta.addEventListener('input', function () { stEl.textContent = 'Unsaved…'; clearTimeout(saveTimer); saveTimer = setTimeout(function () { saveNotes(ta.value); }, 900); });
      container.querySelector('#fl-notes-save').addEventListener('click', function () { clearTimeout(saveTimer); saveNotes(ta.value); });
      container.querySelector('#fl-notes-del').addEventListener('click', function () { clearTimeout(saveTimer); ta.value = ''; saveNotes(''); });

      // YouTube IFrame API with verified start/end enforcement
      function initYt() {
        if (!(window.YT && window.YT.Player)) return;
        const start = Number(vid.startSeconds) || 0;
        const end = (vid.verified && Number(vid.endSeconds) > start) ? Number(vid.endSeconds) : null;
        let done = false, lastGuard = 0;

        function guard() {
          if (!activeYtPlayer || typeof activeYtPlayer.getCurrentTime !== 'function') return;
          const st = activeYtPlayer.getPlayerState();
          if (st !== YT.PlayerState.PLAYING && st !== YT.PlayerState.PAUSED && st !== YT.PlayerState.BUFFERING) return;
          const cur = activeYtPlayer.getCurrentTime(), now = Date.now();
          if (end && start > 0 && cur < start - 0.5 && now - lastGuard > 450) {
            lastGuard = now; activeYtPlayer.seekTo(start, true); return;
          }
          if (end && cur >= end - 0.15) {
            activeYtPlayer.pauseVideo();
            if (cur > end + 0.5 && now - lastGuard > 450) { lastGuard = now; activeYtPlayer.seekTo(end, true); }
            if (!done) { done = true; container.querySelector('#fl-seg-overlay').hidden = false; }
          }
        }

        activeYtPlayer = new YT.Player('fl-yt-host', {
          videoId: vid.video_id,
          host: 'https://www.youtube-nocookie.com',
          playerVars: { start: start, rel: 0, modestbranding: 1, playsinline: 1 },
          events: {
            onReady: function (ev) {
              if (start > 0) try { ev.target.seekTo(start, true); } catch (_) {}
              if (end) segmentMonitor = setInterval(guard, 250);
            },
            onStateChange: guard
          }
        });
        container.querySelector('#fl-seg-replay').onclick = function () {
          done = false; container.querySelector('#fl-seg-overlay').hidden = true;
          activeYtPlayer.seekTo(start, true); activeYtPlayer.playVideo();
        };
      }

      if (window.YT && window.YT.Player) initYt();
      else {
        const tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api'; tag.async = true;
        window.onYouTubeIframeAPIReady = initYt;
        document.head.appendChild(tag);
      }
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  /* ==============================================================
     5. PROJECT LEARNING PAGE (/flutter/project/<id>)
     ============================================================== */
  FL.renderProject = async function (container, projId) {
    cleanupPlayer();
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading Project…</p></section>';
    try {
      const [catalog, data] = await Promise.all([loadCatalog(), ensureLoaded()]);
      const proj = catalog.projects.find(function (p) { return p.id === projId; });
      if (!proj) throw new Error('Project not found.');
      const mod = catalog.modules.find(function (m) { return m.order === proj.moduleOrder; });
      const cur = (data.state.projects && data.state.projects[proj.id]) || { completed: false, milestones: {}, githubUrl: '', notes: '' };

      const milesHtml = proj.milestones.map(function (mTitle, idx) {
        const checked = !!(cur.milestones && cur.milestones[idx]);
        return '<li class="dsa-item-row"><div class="dsa-item-main"><button type="button" class="dsa-check-btn' + (checked ? ' is-done' : '') + '" data-ms-idx="' + idx + '">' + (checked ? '✓' : '') + '</button><span>' + esc(mTitle) + '</span></div></li>';
      }).join('');

      container.innerHTML =
        '<section class="dsa-shell">' +
        '  <div class="dsa-room-breadcrumb">' +
        '    <button type="button" class="dsa-back-btn" id="fl-pr-back">← Flutter Track</button>' +
        (mod ? '<button type="button" class="dsa-back-btn" id="fl-pr-mod">Open ' + esc(mod.name) + '</button>' : '') +
        '  </div>' +
        '  <div class="dsa-info-card">' +
        '    <span class="dsa-eyebrow">PROJECT #' + proj.num + ' · EXCEL STEP #' + proj.step + ' · ' + esc(proj.difficulty.toUpperCase()) + '</span>' +
        '    <h1 class="dsa-title">' + esc(proj.name) + '</h1>' +
        '    <p class="dsa-subtitle">State Management: <b>' + esc(proj.stateMgmt) + '</b> · Backend: <b>' + esc(proj.backend) + '</b> · Duration: <b>' + proj.durationHrs + ' hrs</b></p>' +
        '    <div class="dsa-room-links" style="margin-top:14px">' +
        '      <a class="btn btn--primary" href="' + esc(proj.youtubeUrl) + '" target="_blank" rel="noopener noreferrer">Watch Tutorial on YouTube ↗</a>' +
        '      <button type="button" class="btn btn--mini" id="fl-pr-complete">' + (cur.completed ? 'Project Completed ✓ (Undo)' : 'Mark Project Completed ✓') + '</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="dsa-room-split" style="margin-top:18px">' +
        '    <section class="dsa-subsection"><header class="dsa-sub-head"><h2>Development Milestones</h2></header><ul class="dsa-item-list" id="fl-ms-list">' + milesHtml + '</ul></section>' +
        '    <aside class="dsa-notes-card">' +
        '      <span class="dsa-eyebrow">PORTFOLIO REPO &amp; NOTES</span>' +
        '      <label class="field"><span class="field__label">Personal GitHub Repo URL</span><input type="url" id="fl-pr-gh" value="' + esc(cur.githubUrl || '') + '" placeholder="https://github.com/username/project" /></label>' +
        '      <textarea id="fl-pr-notes" class="dsa-notes-textarea" style="min-height:180px;margin-top:10px" placeholder="Architecture decisions, bugs solved, and deployment notes…">' + esc(cur.notes || '') + '</textarea>' +
        '      <div class="dsa-notes-actions"><button type="button" class="btn btn--primary" id="fl-pr-save">Save Project Progress</button><span id="fl-pr-status" class="dsa-notes-status">Ready</span></div>' +
        '    </aside>' +
        '  </div>' +
        '</section>';

      async function persistProject(nextObj) {
        stateCache.projects[proj.id] = nextObj;
        const stEl = container.querySelector('#fl-pr-status');
        if (stEl) stEl.textContent = 'Saving…';
        if (window.FocuslyCloud && FocuslyCloud.saveFlutterState) {
          const res = await FocuslyCloud.saveFlutterState({ projects: stateCache.projects });
          if (stEl) stEl.textContent = (res && res.ok) ? 'Saved to Supabase ✓' : 'Save failed';
        }
      }

      container.querySelector('#fl-pr-back').addEventListener('click', function () { navTo('/flutter'); });
      const modBtn = container.querySelector('#fl-pr-mod');
      if (modBtn && mod) modBtn.addEventListener('click', function () { navTo('/flutter/module/' + mod.slug); });

      container.querySelector('#fl-ms-list').addEventListener('click', function (e) {
        const b = e.target.closest('[data-ms-idx]');
        if (!b) return;
        const idx = b.getAttribute('data-ms-idx');
        const nextMs = { ...(cur.milestones || {}) };
        nextMs[idx] = !nextMs[idx];
        cur.milestones = nextMs;
        b.classList.toggle('is-done', !!nextMs[idx]);
        b.textContent = nextMs[idx] ? '✓' : '';
        persistProject(cur);
      });

      container.querySelector('#fl-pr-complete').addEventListener('click', function (e) {
        cur.completed = !cur.completed;
        e.target.textContent = cur.completed ? 'Project Completed ✓ (Undo)' : 'Mark Project Completed ✓';
        persistProject(cur);
      });

      container.querySelector('#fl-pr-save').addEventListener('click', function () {
        cur.githubUrl = container.querySelector('#fl-pr-gh').value.trim();
        cur.notes = container.querySelector('#fl-pr-notes').value;
        persistProject(cur);
      });
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  /* ==============================================================
     6. MODULE-END ASSESSMENT (/flutter/assessment/<slug>)
     ============================================================== */
  FL.renderAssessment = async function (container, slug) {
    cleanupPlayer();
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading Assessment…</p></section>';
    try {
      const [catalog, data] = await Promise.all([loadCatalog(), ensureLoaded()]);
      const mod = catalog.modules.find(function (m) { return m.slug === slug; });
      const bank = catalog.assessments[slug];
      if (!mod || !bank) throw new Error('Assessment not found.');

      const existing = (data.state.quizzes && data.state.quizzes[slug]) || { passed: false, bestScore: null, attempts: [], weakConcepts: [] };
      const answers = {};

      const qsHtml = bank.questions.map(function (q, idx) {
        const inputHtml = q.type === 'fill_blank'
          ? '<input type="text" class="fl-assess-input" data-qid="' + esc(q.id) + '" placeholder="Type your answer…" />'
          : '<div class="fl-assess-opts">' + q.options.map(function (opt) {
              return '<label class="fl-assess-opt"><input type="radio" name="q_' + esc(q.id) + '" value="' + esc(opt) + '" data-qid="' + esc(q.id) + '" /><span>' + esc(opt) + '</span></label>';
            }).join('') + '</div>';
        return '<article class="dsa-info-card fl-assess-q"><span class="dsa-eyebrow">Q' + (idx + 1) + ' · ' + esc(q.type.toUpperCase()) + ' · ' + esc(q.concept) + '</span><p class="fl-q-prompt">' + esc(q.prompt) + '</p>' + inputHtml + '<div class="fl-q-feedback" id="fb-' + esc(q.id) + '" hidden></div></article>';
      }).join('');

      container.innerHTML =
        '<section class="dsa-shell">' +
        '  <div class="dsa-room-breadcrumb"><button type="button" class="dsa-back-btn" id="fl-as-back">← Back to ' + esc(mod.name) + '</button></div>' +
        '  <header class="dsa-header"><span class="dsa-eyebrow">PASSING SCORE: ' + bank.passingScore + '% · ATTEMPTS: ' + (existing.attempts ? existing.attempts.length : 0) + '</span><h1 class="dsa-title">' + esc(bank.title) + '</h1></header>' +
        '  <div class="dsa-subsections">' + qsHtml + '</div>' +
        '  <div class="fl-assess-footer"><button type="button" class="btn btn--primary" id="fl-as-submit">Submit Assessment</button><div id="fl-as-result" class="fl-as-result" hidden></div></div>' +
        '</section>';

      container.querySelector('#fl-as-back').addEventListener('click', function () { navTo('/flutter/module/' + slug); });
      container.addEventListener('input', function (e) {
        const qid = e.target.getAttribute('data-qid');
        if (qid) answers[qid] = e.target.value;
      });
      container.addEventListener('change', function (e) {
        const qid = e.target.getAttribute('data-qid');
        if (qid) answers[qid] = e.target.value;
      });

      container.querySelector('#fl-as-submit').addEventListener('click', async function () {
        let correct = 0;
        const weak = [];
        bank.questions.forEach(function (q) {
          const given = String(answers[q.id] || '').trim().toLowerCase();
          const expected = String(q.answer).trim().toLowerCase();
          const ok = given === expected;
          if (ok) correct++;
          else if (weak.indexOf(q.concept) < 0) weak.push(q.concept);

          const fb = container.querySelector('#fb-' + q.id);
          if (fb) {
            fb.hidden = false;
            fb.className = 'fl-q-feedback ' + (ok ? 'is-ok' : 'is-bad');
            fb.innerHTML = '<b>' + (ok ? 'Correct ✓' : 'Incorrect ✗ — Answer: ' + esc(q.answer)) + '</b><p>' + esc(q.explanation) + '</p>';
          }
        });

        const score = Math.round((correct / bank.questions.length) * 100);
        const passed = score >= bank.passingScore;
        const attempts = (existing.attempts || []).slice();
        attempts.unshift({ score, passed, at: new Date().toISOString() });
        const bestScore = existing.bestScore != null ? Math.max(existing.bestScore, score) : score;

        stateCache.quizzes[slug] = {
          passed: existing.passed || passed,
          bestScore,
          latestScore: score,
          attempts: attempts.slice(0, 15),
          weakConcepts: weak
        };

        if (window.FocuslyCloud && FocuslyCloud.saveFlutterState) {
          await FocuslyCloud.saveFlutterState({ quizzes: stateCache.quizzes });
          if (FocuslyCloud.logActivity) {
            FocuslyCloud.logActivity({
              type: passed ? 'flutter_assessment_passed' : 'flutter_assessment_attempted',
              label: (passed ? 'Passed ' : 'Attempted ') + bank.title + ' (' + score + '%)',
              moduleName: mod.name, moduleSlug: slug
            });
          }
        }

        const resBox = container.querySelector('#fl-as-result');
        resBox.hidden = false;
        resBox.innerHTML = '<h3>Score: ' + score + '% (' + correct + '/' + bank.questions.length + ') — ' + (passed ? 'PASSED ✓' : 'Retry Available') + '</h3>' +
          (weak.length ? '<p>Focus revision on: <b>' + esc(weak.join(', ')) + '</b></p>' : '<p>All concepts mastered! Next module unlocked when all module topics are completed.</p>');
      });
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  FL.clearCache = function () {
    cleanupPlayer();
    recordsCache = {};
    stateCache = { projects: {}, quizzes: {} };
    loaded = false;
  };

  FL.loadCatalog = loadCatalog;
  FL.ensureLoaded = ensureLoaded;
  FL.computeAnalytics = computeAnalytics;
  window.FocuslyFlutter = FL;
}());
