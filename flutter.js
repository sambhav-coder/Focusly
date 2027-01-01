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
  let ytApiPromise = null;
  let pdfJsPromise = null;
  let activePdfToken = 0;

  function cleanupPlayer() {
    activePdfToken++;
    if (segmentMonitor) { clearInterval(segmentMonitor); segmentMonitor = null; }
    if (activeYtPlayer) { try { activeYtPlayer.destroy(); } catch (_) {} activeYtPlayer = null; }
  }

  function ensureYouTubeAPI() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise(function (resolve, reject) {
      if (typeof document === 'undefined' || !document.createElement) return reject(new Error('No browser DOM'));
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prev === 'function') try { prev(); } catch (_) {}
        resolve(window.YT);
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = function () { reject(new Error('Failed to load YouTube IFrame API')); };
      document.head.appendChild(tag);
    });
    return ytApiPromise;
  }

  function ensurePdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfJsPromise) return pdfJsPromise;
    pdfJsPromise = new Promise(function (resolve, reject) {
      if (typeof document === 'undefined' || !document.createElement) return reject(new Error('No browser DOM'));
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
      s.async = true;
      s.onload = function () {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
          resolve(window.pdfjsLib);
        } else {
          reject(new Error('PDF.js failed to initialize'));
        }
      };
      s.onerror = function () { reject(new Error('Failed to load PDF.js')); };
      document.head.appendChild(s);
    });
    return pdfJsPromise;
  }

  async function mountSharedYouTubePlayer(hostId, opts) {
    cleanupPlayer();
    const YT = await ensureYouTubeAPI();
    const start = Number(opts.startSeconds) || 0;
    const end = (opts.verified && Number(opts.endSeconds) > start) ? Number(opts.endSeconds) : null;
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
        if (!done && opts.onSegmentComplete) { done = true; opts.onSegmentComplete(); }
      }
    }

    activeYtPlayer = new YT.Player(hostId, {
      videoId: opts.videoId,
      host: 'https://www.youtube-nocookie.com',
      playerVars: { start: start, rel: 0, modestbranding: 1, playsinline: 1 },
      events: {
        onReady: function (ev) {
          if (start > 0) try { ev.target.seekTo(start, true); } catch (_) {}
          if (end) segmentMonitor = setInterval(guard, 250);
        },
        onStateChange: guard,
        onError: function (ev) {
          if (opts.onError) opts.onError(ev.data);
        }
      }
    });

    return {
      replay: function () {
        done = false;
        if (activeYtPlayer && typeof activeYtPlayer.seekTo === 'function') {
          activeYtPlayer.seekTo(start, true);
          activeYtPlayer.playVideo();
        }
      }
    };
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
      const isModUnlocked = true; // All 8 modules accessible for development/review; progress & completion remain accurate
      const isModCompleted = mDone === mTotal && !!quiz.passed;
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
          '  <button type="button" class="dsa-module-card" data-fl-mod="' + esc(m.slug) + '" style="--mod-accent:' + esc(m.accent) + '">' +
          '    <div class="dsa-module-top">' +
          '      <span class="dsa-module-num">MODULE ' + String(m.order).padStart(2, '0') + '</span>' +
          '      <span class="dsa-module-subs">' + (m.completedModule ? 'Completed ✓' : 'Available') + '</span>' +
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

      container.innerHTML =
        '<section class="dsa-shell fl-dash" aria-label="Flutter Development Track">' +
        '  <header class="dsa-header">' +
        '    <button type="button" class="dsa-back-btn" id="fl-back-mountain">← Back to Mountain</button>' +
        '    <span class="dsa-eyebrow">RIVAAN RANAWAT FLUTTER MASTERY · 8 MODULES · 33 VIDEOS</span>' +
        '    <h1 class="dsa-title">Flutter Development</h1>' +
        '    <p class="dsa-subtitle">Choose a module to study official documentation, watch segmented lectures, or open the dedicated Projects showcase.</p>' +
        '  </header>' +
        '  <div class="fl-top-actions">' +
        '    <button type="button" class="btn btn--primary fl-projects-cta" id="fl-open-projects">Projects (17 Real-World Apps) →</button>' +
        (stats.nextTopic ? '<button type="button" class="btn btn--mini" id="fl-continue-btn">Continue: ' + esc(stats.nextTopic.title) + ' →</button>' : '') +
        '  </div>' +
        '  <section class="fl-pace-card">' +
        '    <div class="fl-pace-head"><div><span class="dsa-eyebrow">STUDY PACE CALCULATOR (ESTIMATE ONLY)</span><h2>Plan Your Daily Commitment</h2></div>' +
        '      <div class="prof-filter-pills" id="fl-pace-btns">' +
        [1, 2, 3, 4, 5].map(function (h) { return '<button type="button" class="prof-filter' + (h === 2 ? ' is-active' : '') + '" data-hrs="' + h + '">' + h + ' hr/day</button>'; }).join('') +
        '      </div></div>' +
        '    <div id="fl-pace-out">' + paceHtml(dailyHours) + '</div>' +
        '  </section>' +
        '  <h2 class="fl-section-heading">8-Module Learning Roadmap</h2>' +
        '  <div class="dsa-roadmap-grid">' + modCards + '</div>' +
        '</section>';

      container.querySelector('#fl-back-mountain').addEventListener('click', function () { navTo('/dashboard'); });
      container.querySelector('#fl-open-projects').addEventListener('click', function () { navTo('/flutter/projects'); });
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
        if (mBtn) navTo('/flutter/module/' + mBtn.getAttribute('data-fl-mod'));
      });
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  /* ==============================================================
     1B. DEDICATED FLUTTER PROJECTS PAGE (/flutter/projects)
     ============================================================== */
  FL.renderProjects = async function (container) {
    cleanupPlayer();
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading 17 Flutter Portfolio Projects…</p></section>';
    try {
      const [catalog, data] = await Promise.all([loadCatalog(), ensureLoaded()]);
      const accByMod = {};
      const nameByMod = {};
      catalog.modules.forEach(function (m) { accByMod[m.order] = m.accent; nameByMod[m.order] = m.name; });

      const cardsHtml = catalog.projects.map(function (p) {
        const pSt = (data.state.projects && data.state.projects[p.id]) || {};
        const msDone = pSt.milestones ? Object.values(pSt.milestones).filter(Boolean).length : 0;
        const accent = accByMod[p.moduleOrder] || '#2563EB';
        const modName = nameByMod[p.moduleOrder] || ('Module ' + p.moduleOrder);
        return '' +
          '<button type="button" class="fl-proj-card' + (pSt.completed ? ' is-done' : '') + '" data-fl-proj="' + esc(p.id) + '" style="border-top:3px solid ' + esc(accent) + '">' +
          '  <div class="fl-proj-top"><span>Project #' + p.num + ' · ' + esc(p.difficulty) + '</span><span>' + (pSt.completed ? 'Completed ✓' : (msDone + '/' + p.milestones.length + ' milestones')) + '</span></div>' +
          '  <h3>' + esc(p.name) + '</h3>' +
          '  <p class="fl-proj-desc">' + esc(p.short_description || '') + '</p>' +
          '  <div class="dsa-module-meta">' +
          '    <span class="dsa-chip">' + esc(modName) + '</span>' +
          '    <span class="dsa-chip dsa-chip--question">' + esc(p.stateMgmt) + '</span>' +
          '  </div>' +
          '</button>';
      }).join('');

      container.innerHTML =
        '<section class="dsa-shell">' +
        '  <header class="dsa-header">' +
        '    <button type="button" class="dsa-back-btn" id="fl-proj-back">← Flutter Modules</button>' +
        '    <span class="dsa-eyebrow">PROJECTS MATRIX · 17 REAL-WORLD PORTFOLIO APPS</span>' +
        '    <h1 class="dsa-title">Flutter Projects</h1>' +
        '    <p class="dsa-subtitle">Build production-grade apps step by step with milestones, architecture notes, and personal GitHub tracking.</p>' +
        '  </header>' +
        '  <div class="fl-proj-grid">' + cardsHtml + '</div>' +
        '</section>';

      container.querySelector('#fl-proj-back').addEventListener('click', function () { navTo('/flutter'); });
      container.addEventListener('click', function (e) {
        const b = e.target.closest('[data-fl-proj]');
        if (b) navTo('/flutter/project/' + b.getAttribute('data-fl-proj'));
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
     3. THEORY EXPERIENCE — IN-APP PDF READER (/flutter/theory/<id>)
     ============================================================== */
  FL.renderTheory = async function (container, topicId) {
    cleanupPlayer();
    const myToken = ++activePdfToken;
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading Topic PDF…</p></section>';
    try {
      const [catalog, data] = await Promise.all([loadCatalog(), ensureLoaded()]);
      const found = findSubtopic(catalog, topicId);
      if (!found) throw new Error('Subtopic not found.');
      const { mod, sec, topic } = found;
      const th = topic.theory;
      const pdfUrl = '/' + (topic.theory_pdf || ('assets/pdfs/flutter/' + topic.id + '.pdf'));
      const done = !!(data.records[topic.id] && data.records[topic.id].status === 'completed');

      container.innerHTML =
        '<section class="dsa-shell fl-theory-page">' +
        '  <div class="dsa-room-breadcrumb">' +
        '    <button type="button" class="dsa-back-btn" id="fl-th-back">← ' + esc(mod.name) + '</button>' +
        '    <button type="button" class="btn btn--mini btn--primary" id="fl-th-room">Open Learning Room (Video &amp; Notes) →</button>' +
        '    <button type="button" class="btn btn--mini" id="fl-th-complete">' + (done ? 'Completed ✓ (Undo)' : 'Mark Topic Completed ✓') + '</button>' +
        '  </div>' +
        '  <section class="fl-doc-reader fl-pdf-reader" id="fl-doc-reader">' +
        '    <div class="fl-doc-toolbar">' +
        '      <div><span class="dsa-eyebrow">IN-APP TOPIC THEORY PDF · ' + esc(sec.title.toUpperCase()) + '</span><strong>' + esc(topic.title) + '</strong></div>' +
        '      <div class="fl-doc-controls">' +
        '        <button type="button" class="btn btn--mini" id="fl-pdf-prev">◀ Prev</button>' +
        '        <span class="fl-pdf-page-ind" id="fl-pdf-page-ind">Page 1 / …</span>' +
        '        <button type="button" class="btn btn--mini" id="fl-pdf-next">Next ▶</button>' +
        '        <button type="button" class="btn btn--mini" id="fl-pdf-zout">−</button>' +
        '        <span class="fl-pdf-zoom-ind" id="fl-pdf-zoom-ind">115%</span>' +
        '        <button type="button" class="btn btn--mini" id="fl-pdf-zin">+</button>' +
        '        <button type="button" class="btn btn--mini" id="fl-doc-min">Minimize</button>' +
        '        <button type="button" class="btn btn--mini btn--primary" id="fl-doc-exp">Fullscreen</button>' +
        '      </div>' +
        '    </div>' +
        '    <div class="fl-doc-body fl-pdf-scroll" id="fl-pdf-scroll">' +
        '      <p class="dsa-loading" id="fl-pdf-status" style="margin:24px auto;text-align:center">Rendering PDF pages…</p>' +
        '      <div class="fl-pdf-pages" id="fl-pdf-pages"></div>' +
        '    </div>' +
        '    <div class="fl-pdf-footer">' +
        '      <span>Official Reference:</span>' +
        '      <a href="' + esc(th.doc_url) + '" target="_blank" rel="noopener noreferrer" style="color:#60a5fa">' + esc(th.doc_url) + ' ↗</a>' +
        '    </div>' +
        '  </section>' +
        '</section>';

      const reader = container.querySelector('#fl-doc-reader');
      const minBtn = container.querySelector('#fl-doc-min');
      const expBtn = container.querySelector('#fl-doc-exp');
      const pagesHost = container.querySelector('#fl-pdf-pages');
      const scrollBox = container.querySelector('#fl-pdf-scroll');
      const pageInd = container.querySelector('#fl-pdf-page-ind');
      const zoomInd = container.querySelector('#fl-pdf-zoom-ind');
      const statusEl = container.querySelector('#fl-pdf-status');

      let mode = 'normal';
      let pdfDoc = null;
      let currentPage = 1;
      let totalPages = 1;
      let scale = 1.15;

      function syncMode() {
        reader.classList.toggle('is-minimized', mode === 'minimized');
        reader.classList.toggle('is-expanded', mode === 'expanded');
        minBtn.textContent = mode === 'minimized' ? 'Restore' : 'Minimize';
        expBtn.textContent = mode === 'expanded' ? 'Normal' : 'Fullscreen';
      }
      minBtn.addEventListener('click', function () { mode = (mode === 'minimized') ? 'normal' : 'minimized'; syncMode(); });
      expBtn.addEventListener('click', function () { mode = (mode === 'expanded') ? 'normal' : 'expanded'; syncMode(); });

      async function renderAllPages() {
        if (!pdfDoc || myToken !== activePdfToken) return;
        pagesHost.innerHTML = '';
        if (zoomInd) zoomInd.textContent = Math.round(scale * 100) + '%';
        if (pageInd) pageInd.textContent = 'Page ' + currentPage + ' / ' + totalPages;
        for (let p = 1; p <= totalPages; p++) {
          if (myToken !== activePdfToken) return;
          const page = await pdfDoc.getPage(p);
          const vp = page.getViewport({ scale: scale });
          const canvas = document.createElement('canvas');
          canvas.className = 'fl-pdf-canvas';
          canvas.setAttribute('data-page-num', String(p));
          canvas.width = vp.width;
          canvas.height = vp.height;
          pagesHost.appendChild(canvas);
          await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
        }
        if (statusEl) statusEl.hidden = true;
      }

      function jumpToPage(p) {
        currentPage = Math.max(1, Math.min(totalPages, p));
        if (pageInd) pageInd.textContent = 'Page ' + currentPage + ' / ' + totalPages;
        const target = pagesHost.querySelector('[data-page-num="' + currentPage + '"]');
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      container.querySelector('#fl-pdf-prev').addEventListener('click', function () { jumpToPage(currentPage - 1); });
      container.querySelector('#fl-pdf-next').addEventListener('click', function () { jumpToPage(currentPage + 1); });
      container.querySelector('#fl-pdf-zout').addEventListener('click', function () { scale = Math.max(0.7, +(scale - 0.15).toFixed(2)); renderAllPages(); });
      container.querySelector('#fl-pdf-zin').addEventListener('click', function () { scale = Math.min(2.2, +(scale + 0.15).toFixed(2)); renderAllPages(); });
      scrollBox.addEventListener('scroll', function () {
        const canvases = pagesHost.querySelectorAll('.fl-pdf-canvas');
        const top = scrollBox.scrollTop + 40;
        for (let i = 0; i < canvases.length; i++) {
          if (canvases[i].offsetTop <= top) currentPage = i + 1;
        }
        if (pageInd) pageInd.textContent = 'Page ' + currentPage + ' / ' + totalPages;
      });

      container.querySelector('#fl-th-back').addEventListener('click', function () { navTo('/flutter/module/' + mod.slug); });
      container.querySelector('#fl-th-room').addEventListener('click', function () { navTo('/flutter/room/' + topic.id); });
      container.querySelector('#fl-th-complete').addEventListener('click', async function (e) {
        const cur = (recordsCache[topic.id] && recordsCache[topic.id].status) || 'not_started';
        const next = cur === 'completed' ? 'not_started' : 'completed';
        const res = await setTopicStatus(topic, mod, next);
        if (res && res.ok) e.target.textContent = next === 'completed' ? 'Completed ✓ (Undo)' : 'Mark Topic Completed ✓';
      });

      // Load and render Topic PDF starting at Page 1
      ensurePdfJs().then(function (pdfjsLib) {
        if (myToken !== activePdfToken) return null;
        return pdfjsLib.getDocument(pdfUrl).promise;
      }).then(function (doc) {
        if (!doc || myToken !== activePdfToken) return;
        pdfDoc = doc;
        totalPages = doc.numPages;
        currentPage = 1;
        return renderAllPages();
      }).catch(function (err) {
        if (statusEl) statusEl.textContent = 'PDF viewer unavailable (' + (err && err.message ? err.message : 'error') + ').';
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

      // Shared YouTube IFrame API player with verified start/end enforcement
      mountSharedYouTubePlayer('fl-yt-host', {
        videoId: vid.video_id,
        startSeconds: vid.startSeconds,
        endSeconds: vid.endSeconds,
        verified: vid.verified,
        onSegmentComplete: function () {
          const ov = container.querySelector('#fl-seg-overlay');
          if (ov) ov.hidden = false;
        }
      }).then(function (ctrl) {
        const rep = container.querySelector('#fl-seg-replay');
        if (rep && ctrl) {
          rep.onclick = function () {
            const ov = container.querySelector('#fl-seg-overlay');
            if (ov) ov.hidden = true;
            ctrl.replay();
          };
        }
      }).catch(function () {});
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  /* ==============================================================
     5. PROJECT LEARNING ROOM (/flutter/project/<id>)
     ============================================================== */
  FL.renderProject = async function (container, projId) {
    cleanupPlayer();
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Opening Project Learning Room…</p></section>';
    try {
      const [catalog, data] = await Promise.all([loadCatalog(), ensureLoaded()]);
      const proj = catalog.projects.find(function (p) { return p.id === projId; });
      if (!proj) throw new Error('Project not found.');
      const mod = catalog.modules.find(function (m) { return m.order === proj.moduleOrder; });
      const cur = (data.state.projects && data.state.projects[proj.id]) || { completed: false, milestones: {}, githubUrl: '', notes: '' };
      let isFullscreen = false;
      let saveTimer = null;

      const milesHtml = proj.milestones.map(function (mTitle, idx) {
        const checked = !!(cur.milestones && cur.milestones[idx]);
        return '<li class="dsa-item-row"><div class="dsa-item-main"><button type="button" class="dsa-check-btn' + (checked ? ' is-done' : '') + '" data-ms-idx="' + idx + '">' + (checked ? '✓' : '') + '</button><span>' + esc(mTitle) + '</span></div></li>';
      }).join('');

      container.innerHTML =
        '<section class="dsa-shell dsa-room-page">' +
        '  <div class="dsa-room-breadcrumb">' +
        '    <button type="button" class="dsa-back-btn" id="fl-pr-back">← All 17 Projects</button>' +
        (mod ? '<button type="button" class="dsa-back-btn" id="fl-pr-mod">Open ' + esc(mod.name) + '</button>' : '') +
        '  </div>' +
        '  <div class="dsa-room-split">' +
        '    <div class="dsa-room-left">' +
        '      <div class="dsa-player-card" id="fl-pr-player-card">' +
        '        <div class="dsa-player-toolbar">' +
        '          <div><span class="dsa-inst-badge">Rivaan Ranawat</span><span class="dsa-vid-title">' + esc(proj.name) + ' (' + proj.durationHrs + ' hrs)</span></div>' +
        '          <button type="button" class="btn btn--mini" id="fl-pr-fs">Fullscreen Mode</button>' +
        '        </div>' +
        '        <div class="dsa-iframe-wrap">' +
        '          <div id="fl-pr-yt-host"></div>' +
        '          <div class="dsa-seg-error" id="fl-pr-yt-err" hidden>' +
        '            <p id="fl-pr-yt-err-msg">Video cannot be embedded here.</p>' +
        '            <a href="' + esc(proj.youtubeUrl) + '" class="btn btn--mini" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a>' +
        '          </div>' +
        '        </div>' +
        '      </div>' +
        '      <div class="dsa-info-card">' +
        '        <span class="dsa-eyebrow">PROJECT #' + proj.num + ' · EXCEL STEP #' + proj.step + ' · ' + esc(proj.difficulty.toUpperCase()) + '</span>' +
        '        <h1 class="dsa-title">' + esc(proj.name) + '</h1>' +
        '        <p class="dsa-room-desc">' + esc(proj.short_description || '') + '</p>' +
        '        <p class="dsa-subtitle"><b>Technologies:</b> ' + esc(proj.stateMgmt) + ' · ' + esc(proj.backend) + '</p>' +
        (proj.learning_objectives ? '<p class="dsa-subtitle" style="margin-top:8px"><b>Learning Objectives:</b> ' + esc(proj.learning_objectives.join(' ')) + '</p>' : '') +
        (proj.prerequisites ? '<p class="dsa-subtitle" style="margin-top:6px"><b>Prerequisites:</b> ' + esc(proj.prerequisites.join(' · ')) + '</p>' : '') +
        (proj.expected_outcome ? '<p class="dsa-subtitle" style="margin-top:6px"><b>Expected Outcome:</b> ' + esc(proj.expected_outcome) + '</p>' : '') +
        '        <div class="dsa-room-links" style="margin-top:14px">' +
        '          <button type="button" class="btn btn--primary" id="fl-pr-complete">' + (cur.completed ? 'Project Completed ✓ (Undo)' : 'Mark Project Completed ✓') + '</button>' +
        '        </div>' +
        '      </div>' +
        '      <section class="dsa-subsection"><header class="dsa-sub-head"><h2>Implementation Steps &amp; Milestones</h2></header><ul class="dsa-item-list" id="fl-ms-list">' + milesHtml + '</ul></section>' +
        '    </div>' +
        '    <div class="dsa-room-right">' +
        '      <aside class="dsa-notes-card">' +
        '        <div class="dsa-notes-head"><div><span class="dsa-eyebrow">PROJECT NOTES &amp; PORTFOLIO</span><h2>Personal Notes</h2></div><span id="fl-pr-status" class="dsa-notes-status">' + (cur.notes ? 'Loaded from Supabase' : 'Ready') + '</span></div>' +
        '        <label class="field" style="margin-bottom:10px"><span class="field__label">Personal GitHub Repo URL</span><input type="url" id="fl-pr-gh" value="' + esc(cur.githubUrl || '') + '" placeholder="https://github.com/username/project" /></label>' +
        '        <textarea id="fl-pr-notes" class="dsa-notes-textarea" placeholder="Write architecture notes, bugs fixed, commands, and deployment steps…">' + esc(cur.notes || '') + '</textarea>' +
        '        <div class="dsa-notes-actions">' +
        '          <button type="button" class="btn btn--primary" id="fl-pr-save">Save Notes</button>' +
        '          <button type="button" class="btn btn--mini dsa-notes-del" id="fl-pr-del">Delete Notes</button>' +
        '        </div>' +
        '      </aside>' +
        '    </div>' +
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

      container.querySelector('#fl-pr-back').addEventListener('click', function () { navTo('/flutter/projects'); });
      const modBtn = container.querySelector('#fl-pr-mod');
      if (modBtn && mod) modBtn.addEventListener('click', function () { navTo('/flutter/module/' + mod.slug); });

      container.querySelector('#fl-pr-fs').addEventListener('click', function (e) {
        isFullscreen = !isFullscreen;
        container.querySelector('#fl-pr-player-card').classList.toggle('is-fullscreen', isFullscreen);
        e.target.textContent = isFullscreen ? 'Compact Mode' : 'Fullscreen Mode';
      });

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

      const prNotes = container.querySelector('#fl-pr-notes');
      prNotes.addEventListener('input', function () {
        const stEl = container.querySelector('#fl-pr-status');
        if (stEl) stEl.textContent = 'Unsaved…';
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () {
          cur.githubUrl = container.querySelector('#fl-pr-gh').value.trim();
          cur.notes = prNotes.value;
          persistProject(cur);
        }, 900);
      });

      container.querySelector('#fl-pr-save').addEventListener('click', function () {
        clearTimeout(saveTimer);
        cur.githubUrl = container.querySelector('#fl-pr-gh').value.trim();
        cur.notes = prNotes.value;
        persistProject(cur);
      });

      container.querySelector('#fl-pr-del').addEventListener('click', function () {
        clearTimeout(saveTimer);
        prNotes.value = '';
        cur.notes = '';
        persistProject(cur);
      });

      mountSharedYouTubePlayer('fl-pr-yt-host', {
        videoId: proj.videoId,
        startSeconds: 0,
        verified: false,
        onError: function () {
          const err = container.querySelector('#fl-pr-yt-err');
          if (err) err.hidden = false;
        }
      }).catch(function () {
        const err = container.querySelector('#fl-pr-yt-err');
        if (err) err.hidden = false;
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
