/* ============================================================================
   FOCUSLY · dsa.js
   Phase 2: Official Striver A2Z DSA Roadmap, Module/Subsection Detail,
   Learning Room (Embedded YouTube Player + Personal Notes via focusly.lessons),
   External Platform Links, and Focusly AI Visual Placeholder.
   Primary Data Source: data/dsa-catalog.json
   ========================================================================== */
(function () {
  'use strict';

  const DSA = {};
  let catalogPromise = null;
  let cachedCatalog = null;
  let javaCatalogPromise = null;
  let cachedJavaCatalog = null;
  let recordsCache = {};
  let recordsLoaded = false;
  let javaRecordsCache = {};
  let javaRecordsLoaded = false;
  let ytApiPromise = null;
  let activeYtPlayer = null;
  let segmentMonitor = null;

  function cleanupPlayer() {
    if (segmentMonitor) {
      clearInterval(segmentMonitor);
      segmentMonitor = null;
    }
    if (activeYtPlayer) {
      try { activeYtPlayer.destroy(); } catch (_) {}
      activeYtPlayer = null;
    }
  }

  function ensureYouTubeAPI() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise(function (resolve, reject) {
      if (typeof document === 'undefined' || !document.createElement) {
        return reject(new Error('YouTube API unavailable outside browser'));
      }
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
      setTimeout(function () {
        if (!(window.YT && window.YT.Player)) reject(new Error('YouTube API load timeout'));
      }, 9000);
    });
    return ytApiPromise;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function enforceSegmentBounds(currentTime, startSeconds, endSeconds) {
    const start = Math.max(0, Number(startSeconds) || 0);
    const hasEnd = endSeconds != null && Number.isFinite(Number(endSeconds)) && Number(endSeconds) > start;
    const end = hasEnd ? Number(endSeconds) : null;
    const cur = Number(currentTime) || 0;
    if (start > 0 && cur < start - 0.75) {
      return { action: 'seek_start', targetTime: start };
    }
    if (hasEnd && cur >= end - 0.25) {
      return { action: 'complete', targetTime: end };
    }
    return { action: 'ok', targetTime: cur };
  }

  function parseSegment(v) {
    if (!v || !v.video_id || !/^[A-Za-z0-9_-]{11}$/.test(v.video_id)) {
      return { validId: false, start: 0, end: null, segmented: false };
    }
    let start = Number(v.startSeconds);
    if (!Number.isFinite(start) || start < 0) {
      const tm = String(v.url || '').match(/[?&]t=(\d+)/);
      start = tm ? Number(tm[1]) : 0;
    }
    let end = Number(v.endSeconds);
    const hasEnd = Number.isFinite(end) && end > start;
    return {
      validId: true,
      start: Math.max(0, Math.floor(start)),
      end: hasEnd ? Math.floor(end) : null,
      segmented: hasEnd
    };
  }

  const MODULE_ACCENTS = [
    '#3b82f6', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b',
    '#ec4899', '#6366f1', '#14b8a6', '#f97316', '#84cc16',
    '#0ea5e9', '#a855f7', '#22c55e', '#eab308', '#ef4444',
    '#38bdf8', '#2563eb', '#34d399', '#f472b6', '#fbbf24'
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function loadCatalog() {
    if (cachedCatalog) return Promise.resolve(cachedCatalog);
    if (!catalogPromise) {
      catalogPromise = fetch('/data/dsa-catalog.json', { cache: 'no-store' })
        .then(function (r) {
          if (!r.ok) throw new Error('Failed to load DSA catalog (' + r.status + ')');
          return r.json();
        })
        .then(function (json) {
          cachedCatalog = json;
          return json;
        });
    }
    return catalogPromise;
  }

  function loadJavaCatalog() {
    if (cachedJavaCatalog) return Promise.resolve(cachedJavaCatalog);
    if (!javaCatalogPromise) {
      javaCatalogPromise = fetch('/data/dsa-java-catalog.json', { cache: 'no-store' })
        .then(function (r) {
          if (!r.ok) return { items: [], by_dsa_item_id: {} };
          return r.json();
        })
        .then(function (json) {
          cachedJavaCatalog = json || { items: [], by_dsa_item_id: {} };
          return cachedJavaCatalog;
        })
        .catch(function () {
          cachedJavaCatalog = { items: [], by_dsa_item_id: {} };
          return cachedJavaCatalog;
        });
    }
    return javaCatalogPromise;
  }

  async function ensureRecordsLoaded(force) {
    if (recordsLoaded && !force) return recordsCache;
    if (window.FocuslyCloud && FocuslyCloud.loadLessonRecords) {
      const res = await FocuslyCloud.loadLessonRecords('dsa');
      if (res && res.ok) {
        recordsCache = res.records || {};
        recordsLoaded = true;
      }
    }
    return recordsCache;
  }

  async function ensureJavaRecordsLoaded(force) {
    if (javaRecordsLoaded && !force) return javaRecordsCache;
    if (window.FocuslyCloud && FocuslyCloud.loadLessonRecords) {
      const res = await FocuslyCloud.loadLessonRecords('dsa_java');
      if (res && res.ok) {
        javaRecordsCache = res.records || {};
        javaRecordsLoaded = true;
      }
    }
    return javaRecordsCache;
  }

  async function setJavaItemStatus(javaEntry, nextStatus) {
    if (!window.FocuslyCloud || !FocuslyCloud.setLessonStatus) return { ok: false };
    const res = await FocuslyCloud.setLessonStatus('dsa_java', javaEntry.id, nextStatus);
    if (res && res.ok) {
      const existing = javaRecordsCache[javaEntry.id] || {};
      javaRecordsCache[javaEntry.id] = {
        status: nextStatus,
        notes: existing.notes || '',
        completed_at: nextStatus === 'completed' ? new Date().toISOString() : null,
        updated_at: res.updatedAt
      };
      if (FocuslyCloud.logActivity) {
        FocuslyCloud.logActivity({
          type: nextStatus === 'completed' ? 'java_item_completed' : 'java_item_attempted',
          label: (nextStatus === 'completed' ? 'Completed Java: "' : 'Updated Java: "') + javaEntry.concept_title + '"',
          moduleName: javaEntry.excel_module,
          itemId: javaEntry.id,
          moduleSlug: ''
        });
      }
    }
    return res;
  }

  function statusOf(records, itemId) {
    const rec = records && records[itemId];
    return (rec && rec.status) ? rec.status : 'not_started';
  }

  function computeAnalytics(catalog, records) {
    const modules = buildModuleIndex(catalog);
    const eligibleTypes = { theory: true, question: true };
    let totalEligible = 0, completedItems = 0, inProgressItems = 0, notStartedItems = 0;
    let totalQuestions = 0, completedQuestions = 0, attemptedQuestions = 0, notStartedQuestions = 0;
    let totalTheory = 0, studiedTheory = 0;
    let completedModules = 0, inProgressModules = 0;

    const moduleStats = modules.map(function (m) {
      let mTotal = 0, mDone = 0, mProg = 0;
      const subStats = [];

      const subs = Array.from(m.subsections.values()).sort(function (a, b) {
        if (a.order === 0) return 1;
        if (b.order === 0) return -1;
        return a.order - b.order;
      });

      subs.forEach(function (sub) {
        let sTotal = 0, sDone = 0, sProg = 0;
        sub.items.forEach(function (it) {
          if (!eligibleTypes[it.item_type]) return;
          const st = statusOf(records, it.id);
          sTotal++;
          mTotal++;
          totalEligible++;

          if (it.item_type === 'question') {
            totalQuestions++;
            if (st === 'completed') completedQuestions++;
            else if (st === 'in_progress') attemptedQuestions++;
            else notStartedQuestions++;
          } else if (it.item_type === 'theory') {
            totalTheory++;
            if (st === 'completed') studiedTheory++;
          }

          if (st === 'completed') { sDone++; mDone++; completedItems++; }
          else if (st === 'in_progress') { sProg++; mProg++; inProgressItems++; }
          else notStartedItems++;
        });
        if (sTotal > 0) {
          subStats.push({
            order: sub.order,
            name: sub.name,
            moduleSlug: m.slug,
            moduleName: m.name,
            total: sTotal,
            completed: sDone,
            inProgress: sProg,
            notStarted: sTotal - sDone - sProg,
            pct: Math.round((sDone / sTotal) * 100)
          });
        }
      });

      if (mTotal > 0 && mDone === mTotal) completedModules++;
      else if (mDone > 0 || mProg > 0) inProgressModules++;

      return {
        order: m.order,
        name: m.name,
        slug: m.slug,
        accent: m.accent,
        total: mTotal,
        completed: mDone,
        inProgress: mProg,
        notStarted: mTotal - mDone - mProg,
        pct: mTotal > 0 ? Math.round((mDone / mTotal) * 100) : 0,
        subsections: subStats
      };
    });

    return {
      totalEligible: totalEligible,
      completedItems: completedItems,
      inProgressItems: inProgressItems,
      notStartedItems: notStartedItems,
      overallPct: totalEligible > 0 ? Math.round((completedItems / totalEligible) * 100) : 0,
      totalQuestions: totalQuestions,
      completedQuestions: completedQuestions,
      attemptedQuestions: attemptedQuestions,
      notStartedQuestions: notStartedQuestions,
      totalTheory: totalTheory,
      studiedTheory: studiedTheory,
      totalModules: moduleStats.length,
      completedModules: completedModules,
      inProgressModules: inProgressModules,
      modules: moduleStats
    };
  }

  async function setItemStatus(item, nextStatus) {
    const prevRec = recordsCache[item.id] ? { ...recordsCache[item.id] } : { status: 'not_started', notes: '' };
    const prevStatus = prevRec.status || 'not_started';
    if (prevStatus === nextStatus) return { ok: true };

    // Optimistic update
    recordsCache[item.id] = {
      status: nextStatus,
      notes: prevRec.notes || '',
      completed_at: nextStatus === 'completed' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    };

    if (window.FocuslyCloud && FocuslyCloud.setLessonStatus) {
      const res = await FocuslyCloud.setLessonStatus('dsa', item.id, nextStatus);
      if (!res || !res.ok) {
        // Rollback on failure
        recordsCache[item.id] = prevRec;
        return res || { ok: false, reason: 'save-failed' };
      }

      // Log genuine progress event
      if (FocuslyCloud.logActivity) {
        const modSlug = item.module_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        let evtType = 'marked_attempted';
        let label = 'Marked "' + item.item_title + '" as Attempted';
        if (nextStatus === 'completed') {
          evtType = item.item_type === 'theory' ? 'theory_completed' : 'question_completed';
          label = 'Completed "' + item.item_title + '"';
        } else if (prevStatus === 'completed') {
          evtType = 'completion_undone';
          label = 'Undid completion for "' + item.item_title + '"';
        }
        FocuslyCloud.logActivity({ type: evtType, label: label, moduleName: item.module_name, itemId: item.id, moduleSlug: modSlug });
      }
      return { ok: true };
    }
    return { ok: false, reason: 'cloud-unavailable' };
  }

  function buildModuleIndex(catalog) {
    const map = new Map();
    (catalog.items || []).forEach(function (it) {
      if (!map.has(it.module_order)) {
        const slug = it.module_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        map.set(it.module_order, {
          order: it.module_order,
          name: it.module_name,
          slug: slug,
          accent: MODULE_ACCENTS[(it.module_order - 1) % MODULE_ACCENTS.length],
          subsections: new Map(),
          counts: { theory: 0, question: 0, contest: 0, total: 0 }
        });
      }
      const mod = map.get(it.module_order);
      mod.counts.total++;
      if (mod.counts[it.item_type] != null) mod.counts[it.item_type]++;

      const subKey = it.subsection_order + '::' + (it.subsection_name || 'Contests & Assessments');
      if (!mod.subsections.has(subKey)) {
        mod.subsections.set(subKey, {
          order: it.subsection_order,
          name: it.subsection_name || 'Contests & Assessments',
          items: []
        });
      }
      mod.subsections.get(subKey).items.push(it);
    });

    return Array.from(map.values()).sort(function (a, b) { return a.order - b.order; });
  }

  function platformIconSvg(platform) {
    if (platform === 'LeetCode') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z"/></svg>';
    }
    if (platform === 'GeeksforGeeks') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="12" r="4.5"/><circle cx="16" cy="12" r="4.5"/><path d="M8 12h2M14 12h2"/></svg>';
    }
    if (platform === 'AlgoMaster') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3L4 20h3.5l1.6-3.8h5.8L16.5 20H20L12 3z"/><path d="M9.8 13L12 7.8 14.2 13H9.8z"/></svg>';
    }
    if (platform === 'Profound Academy') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M6 10.5v5.5c0 2 2.7 3.5 6 3.5s6-1.5 6-3.5v-5.5"/></svg>';
    }
    if (platform === 'OneBy7') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8.5 8.5v7M12.5 9h3.5l-2.5 6.5"/></svg>';
    }
    if (platform === 'DevStackFlow') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 12l10 5 10-5"/><path d="M2 17l10 5 10-5"/></svg>';
    }
    if (platform === 'InterviewBit') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4H5v16h3"/><path d="M16 4h3v16h-3"/><path d="M12 8v8"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/></svg>';
  }

  function youtubeIconSvg() {
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>';
  }

  function navTo(path) {
    if (window.FocuslyApp && FocuslyApp.goPath) {
      FocuslyApp.goPath(path);
    }
  }

  /* ==============================================================
     1. MAIN 2.5D DSA ROADMAP (/dsa)
     ============================================================== */
  DSA.renderRoadmap = async function (container) {
    cleanupPlayer();
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading Official Striver A2Z DSA Roadmap…</p></section>';
    try {
      const [catalog, records, javaCatalog] = await Promise.all([loadCatalog(), ensureRecordsLoaded(), loadJavaCatalog()]);
      const modules = buildModuleIndex(catalog);
      const analytics = computeAnalytics(catalog, records);
      const statsBySlug = {};
      analytics.modules.forEach(function (ms) { statsBySlug[ms.slug] = ms; });

      const cardsHtml = modules.map(function (m, idx) {
        const subCount = Array.from(m.subsections.values()).filter(function (s) { return s.order > 0; }).length;
        const isLast = idx === modules.length - 1;
        const ms = statsBySlug[m.slug] || { completed: 0, total: 0, pct: 0 };
        return '' +
          '<div class="dsa-node-wrap">' +
          '  <button type="button" class="dsa-module-card" data-module-slug="' + esc(m.slug) + '" style="--mod-accent:' + esc(m.accent) + '">' +
          '    <div class="dsa-module-top">' +
          '      <span class="dsa-module-num">MODULE ' + String(m.order).padStart(2, '0') + '</span>' +
          '      <span class="dsa-module-subs">' + subCount + ' ' + (subCount === 1 ? 'subsection' : 'subsections') + '</span>' +
          '    </div>' +
          '    <h2 class="dsa-module-title">' + esc(m.name) + '</h2>' +
          '    <div class="dsa-mod-prog">' +
          '      <div class="dsa-mod-prog-bar"><span style="width:' + ms.pct + '%;background:' + esc(m.accent) + '"></span></div>' +
          '      <span class="dsa-mod-prog-txt">' + ms.completed + ' / ' + ms.total + ' (' + ms.pct + '%)</span>' +
          '    </div>' +
          '    <div class="dsa-module-meta">' +
          (m.counts.theory ? '<span class="dsa-chip dsa-chip--theory">' + m.counts.theory + ' theory</span>' : '') +
          (m.counts.question ? '<span class="dsa-chip dsa-chip--question">' + m.counts.question + ' questions</span>' : '') +
          (m.counts.contest ? '<span class="dsa-chip dsa-chip--contest">' + m.counts.contest + ' contest</span>' : '') +
          '    </div>' +
          '  </button>' +
          (isLast ? '' : '<div class="dsa-arrow" aria-hidden="true">→</div>') +
          '</div>';
      }).join('');

      container.innerHTML =
        '<section class="dsa-shell dsa-roadmap-page" aria-label="DSA Roadmap">' +
        '  <header class="dsa-header">' +
        '    <div>' +
        '      <button type="button" class="dsa-back-btn" id="dsa-back-mountain">← Back to Mountain</button>' +
        '      <span class="dsa-eyebrow">STRIVER\'S A2Z DSA SHEET · 20 MODULES · ' + analytics.completedItems + ' / ' + analytics.totalEligible + ' COMPLETED (' + analytics.overallPct + '%)</span>' +
        '      <h1 class="dsa-title">DSA with Java Roadmap</h1>' +
        '      <p class="dsa-subtitle">Select any module to explore its subsections, theory lectures, TakeUForward practice problems, and personal notes. (495 eligible learning items = 453 questions + 42 theory; 16 module contests excluded from %).</p>' +
        '    </div>' +
        '  </header>' +
        '  <div class="dsa-roadmap-grid">' + cardsHtml + '</div>' +
        '</section>';

      container.querySelector('#dsa-back-mountain').addEventListener('click', function () {
        navTo('/dashboard');
      });

      container.querySelector('.dsa-roadmap-grid').addEventListener('click', function (e) {
        const card = e.target.closest('[data-module-slug]');
        if (!card) return;
        navTo('/dsa/module/' + card.getAttribute('data-module-slug'));
      });
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  /* ==============================================================
     2. MODULE & SUBSECTION DETAIL (/dsa/module/<slug>)
     ============================================================== */
  DSA.renderModule = async function (container, moduleSlug) {
    cleanupPlayer();
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading module…</p></section>';
    try {
      const [catalog, _records, javaCatalog] = await Promise.all([loadCatalog(), ensureRecordsLoaded(), loadJavaCatalog()]);
      const modules = buildModuleIndex(catalog);
      const mod = modules.find(function (m) { return m.slug === moduleSlug; }) || modules[0];
      if (!mod) throw new Error('Module not found.');

      const itemById = {};
      (catalog.items || []).forEach(function (it) { itemById[it.id] = it; });

      const subsections = Array.from(mod.subsections.values()).sort(function (a, b) {
        if (a.order === 0) return 1;
        if (b.order === 0) return -1;
        return a.order - b.order;
      });

      function paintModuleView() {
        const analytics = computeAnalytics(catalog, recordsCache);
        const modStat = analytics.modules.find(function (ms) { return ms.slug === mod.slug; }) || { completed: 0, total: 0, pct: 0 };

        const sectionsHtml = subsections.map(function (sub) {
          let subDone = 0, subEligible = 0;
          sub.items.forEach(function (it) {
            if (it.item_type === 'theory' || it.item_type === 'question') {
              subEligible++;
              if (statusOf(recordsCache, it.id) === 'completed') subDone++;
            }
          });
          const subPct = subEligible > 0 ? Math.round((subDone / subEligible) * 100) : 0;

          const rowsHtml = sub.items.sort(function (a, b) { return a.item_order - b.item_order; }).map(function (it) {
            const isQuestion = it.item_type === 'question';
            const isEligible = it.item_type === 'question' || it.item_type === 'theory';
            const hasVideos = it.resources && it.resources.videos && it.resources.videos.length > 0;
            const platforms = (it.resources && it.resources.platforms) || [];
            const rec = recordsCache[it.id] || {};
            const st = rec.status || 'not_started';
            const hasNote = !!(rec.notes);

            const checkBtn = isEligible
              ? '<button type="button" class="dsa-check-btn' + (st === 'completed' ? ' is-done' : '') + '" data-toggle-complete="' + esc(it.id) + '" title="' + (st === 'completed' ? 'Undo completion' : 'Mark completed') + '" aria-label="' + (st === 'completed' ? 'Undo completion' : 'Mark completed') + '">' +
                (st === 'completed' ? '✓' : '') +
                '</button>'
              : '';

            const titleEl = isQuestion
              ? '<a class="dsa-item-link' + (st === 'completed' ? ' is-done' : '') + '" href="' + esc(it.official_source_url) + '" target="_blank" rel="noopener noreferrer" title="Practice on TakeUForward">' + esc(it.item_title) + '</a>'
              : '<button type="button" class="dsa-item-link dsa-item-link--btn' + (st === 'completed' ? ' is-done' : '') + '" data-open-room="' + esc(it.id) + '">' + esc(it.item_title) + '</button>';

            const platformBtns = platforms.map(function (p) {
              if (Array.isArray(p.links) && p.links.length > 1) {
                const popLinks = p.links.map(function (lk) {
                  return '<a class="dsa-plat-pop-link" href="' + esc(lk.url) + '" target="_blank" rel="noopener noreferrer">' + esc(lk.label) + ' ↗</a>';
                }).join('');
                return '<span class="dsa-plat-pop-wrap">' +
                  '<button type="button" class="dsa-plat-btn dsa-plat-btn--' + esc(p.platform.toLowerCase()) + '" data-plat-pop-btn aria-expanded="false" title="Practice on ' + esc(p.platform) + ' (' + p.links.length + ' problems)" aria-label="Practice on ' + esc(p.platform) + '">' +
                  platformIconSvg(p.platform) +
                  '</button>' +
                  '<div class="dsa-plat-popover" hidden>' + popLinks + '</div>' +
                  '</span>';
              }
              const slugCls = p.platform.toLowerCase().replace(/[^a-z0-9]+/g, '-');
              const tip = p.note || (p.platform === 'AlgoMaster' ? 'Practice on AlgoMaster' : ('Open on ' + p.platform));
              const labelHtml = p.label ? '<span class="dsa-plat-label">' + esc(p.label) + '</span>' : '';
              return '<a class="dsa-plat-btn dsa-plat-btn--' + esc(slugCls) + (p.label ? ' dsa-plat-btn--labeled' : '') + '" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' +
                platformIconSvg(p.platform) +
                labelHtml +
                '</a>';
            }).join('');

            const ytBtn = hasVideos
              ? '<button type="button" class="dsa-yt-btn" data-open-room="' + esc(it.id) + '" title="Watch video inside Focusly (' + it.resources.videos.length + ')" aria-label="Watch video inside Focusly">' +
                youtubeIconSvg() +
                '</button>'
              : '';

            const roomBtn = '<button type="button" class="dsa-room-btn' + (hasNote ? ' has-note' : '') + '" data-open-room="' + esc(it.id) + '" title="Open Learning Room & Personal Notes">' +
              (hasNote ? 'Notes •' : 'Room') +
              '</button>';

            return '' +
              '<li class="dsa-item-row">' +
              '  <div class="dsa-item-main">' +
              checkBtn +
              '    <span class="dsa-type-badge dsa-type-badge--' + esc(it.item_type) + '">' + esc(it.item_type.toUpperCase()) + '</span>' +
              titleEl +
              '  </div>' +
              '  <div class="dsa-item-actions">' +
              platformBtns +
              ytBtn +
              roomBtn +
              '  </div>' +
              '</li>';
          }).join('');

          return '' +
            '<section class="dsa-subsection" style="--mod-accent:' + esc(mod.accent) + '">' +
            '  <header class="dsa-sub-head">' +
            '    <h2>' + (sub.order > 0 ? esc(mod.order + '.' + sub.order + ' ') : '') + esc(sub.name) + '</h2>' +
            '    <span class="dsa-sub-count">' + (subEligible > 0 ? (subDone + ' / ' + subEligible + ' (' + subPct + '%)') : (sub.items.length + ' items')) + '</span>' +
            '  </header>' +
            '  <ul class="dsa-item-list">' + rowsHtml + '</ul>' +
            '</section>';
        }).join('');

        container.innerHTML =
          '<section class="dsa-shell dsa-module-page" aria-label="' + esc(mod.name) + '">' +
          '  <header class="dsa-header">' +
          '    <button type="button" class="dsa-back-btn" id="dsa-back-roadmap">← All 20 Modules</button>' +
          '    <span class="dsa-eyebrow" style="color:' + esc(mod.accent) + '">MODULE ' + String(mod.order).padStart(2, '0') + ' · ' + modStat.completed + ' / ' + modStat.total + ' COMPLETED (' + modStat.pct + '%)</span>' +
          '    <h1 class="dsa-title">' + esc(mod.name) + '</h1>' +
          '    <p class="dsa-subtitle">Click a question title to practice on TakeUForward, mark items as Attempted or Completed explicitly, or open the Learning Room for videos &amp; personal notes.</p>' +
          '  </header>' +
          '  <div class="dsa-subsections">' + sectionsHtml + '</div>' +
          '</section>';

        container.querySelector('#dsa-back-roadmap').addEventListener('click', function () {
          navTo('/dsa');
        });
      }

      paintModuleView();

      container.addEventListener('click', async function (e) {
        const popBtn = e.target.closest('[data-plat-pop-btn]');
        if (popBtn) {
          const wrap = popBtn.closest('.dsa-plat-pop-wrap');
          const pop = wrap && wrap.querySelector('.dsa-plat-popover');
          const willOpen = pop ? pop.hidden : false;
          Array.prototype.forEach.call(container.querySelectorAll('.dsa-plat-popover'), function (el) { el.hidden = true; });
          Array.prototype.forEach.call(container.querySelectorAll('[data-plat-pop-btn]'), function (el) { el.setAttribute('aria-expanded', 'false'); });
          if (pop && willOpen) {
            pop.hidden = false;
            popBtn.setAttribute('aria-expanded', 'true');
          }
          return;
        }
        if (!e.target.closest('.dsa-plat-pop-wrap')) {
          Array.prototype.forEach.call(container.querySelectorAll('.dsa-plat-popover'), function (el) { el.hidden = true; });
          Array.prototype.forEach.call(container.querySelectorAll('[data-plat-pop-btn]'), function (el) { el.setAttribute('aria-expanded', 'false'); });
        }
        const javaRoomBtn = e.target.closest('[data-open-java-room]');
        if (javaRoomBtn) {
          navTo('/dsa/room/' + javaRoomBtn.getAttribute('data-open-java-room') + '?lang=java');
          return;
        }
        const roomBtn = e.target.closest('[data-open-room]');
        if (roomBtn) {
          navTo('/dsa/room/' + roomBtn.getAttribute('data-open-room'));
          return;
        }
        const compBtn = e.target.closest('[data-toggle-complete]');
        if (compBtn) {
          const id = compBtn.getAttribute('data-toggle-complete');
          const it = itemById[id];
          if (!it) return;
          const cur = statusOf(recordsCache, id);
          const next = cur === 'completed' ? 'not_started' : 'completed';
          const res = await setItemStatus(it, next);
          if (res && res.ok) paintModuleView();
          return;
        }
        const attBtn = e.target.closest('[data-toggle-attempt]');
        if (attBtn) {
          const id = attBtn.getAttribute('data-toggle-attempt');
          const it = itemById[id];
          if (!it) return;
          const cur = statusOf(recordsCache, id);
          const next = cur === 'in_progress' ? 'not_started' : 'in_progress';
          const res = await setItemStatus(it, next);
          if (res && res.ok) paintModuleView();
        }
      });
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  /* ==============================================================
     3. LEARNING ROOM (/dsa/room/<id>)
     ============================================================== */
  DSA.renderLearningRoom = async function (container, rawItemId) {
    cleanupPlayer();
    const parts = String(rawItemId || '').split('?');
    const itemId = parts[0];
    const queryStr = parts[1] || (typeof window !== 'undefined' && window.location ? window.location.search.replace(/^\?/, '') : '');
    let activeLang = new URLSearchParams(queryStr).get('lang') === 'java' ? 'java' : 'cpp';

    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Opening Learning Room…</p></section>';
    try {
      const [catalog, records, javaCatalog, javaRecords] = await Promise.all([
        loadCatalog(),
        ensureRecordsLoaded(),
        loadJavaCatalog(),
        ensureJavaRecordsLoaded()
      ]);
      const item = (catalog.items || []).find(function (i) { return i.id === itemId; });
      if (!item) throw new Error('Learning item not found: ' + itemId);

      const javaEntries = (javaCatalog && javaCatalog.by_dsa_item_id && javaCatalog.by_dsa_item_id[item.id]) || [];
      let activeJavaIdx = 0;

      if (activeLang === 'java' && javaEntries.length) {
        renderJavaLearningRoom();
        return;
      }

      function renderJavaLearningRoom() {
        cleanupPlayer();
        const jEntry = javaEntries[activeJavaIdx] || null;
        const jRec = jEntry ? (javaRecords[jEntry.id] || {}) : {};
        const jStatus = jRec.status || 'not_started';
        const jNote = jRec.notes || '';
        const primary = jEntry && jEntry.primary_resource;
        const backup = jEntry && jEntry.backup_resource;
        function classifyJavaResourceState(res) {
          if (!res) return { kind: 'none', playable: false, label: 'None', cls: 'is-pending' };
          if (/striver|take\s*u\s*forward|raj\s*vikramaditya/i.test((res.creator || '') + ' ' + (res.verifiedChannel || ''))) {
            return { kind: 'excluded_striver', playable: false, label: 'Striver A2Z Resource (See Striver A2Z Tab)', cls: 'is-pending' };
          }
          if (res.isAvailable === false) {
            return { kind: 'unavailable', playable: false, label: 'Video Unavailable on YouTube', cls: 'is-pending' };
          }
          if (res.hasDirectVideoId && res.videoId) {
            const base = res.isSupplementary ? 'Supplementary Video' : 'Verified Video';
            const ts = res.timestampGuide ? (' · ' + res.timestampGuide) : '';
            return { kind: 'video', playable: true, label: base + ts, cls: 'is-verified' };
          }
          if (res.resourceType === 'playlist' && res.verifiedPlaylist && res.playlistId) {
            return { kind: 'playlist', playable: true, label: 'Verified Playlist', cls: 'is-verified' };
          }
          return { kind: 'creator_ref', playable: false, label: 'Creator/Lecture Reference (No verified direct video URL found)', cls: 'is-pending' };
        }

        function isPlayableRes(res) {
          return classifyJavaResourceState(res).playable;
        }

        let activeRes = isPlayableRes(primary) ? primary : (isPlayableRes(backup) ? backup : null);
        let jFullscreen = false;
        let jSaveTimer = null;

        const selectorBar =
          '<div class="dsa-lang-selector" role="tablist" aria-label="DSA Content Track">' +
          '  <button type="button" class="dsa-lang-tab" id="dsa-tab-cpp" role="tab" aria-selected="false">Striver A2Z Content</button>' +
          '  <button type="button" class="dsa-lang-tab is-active" id="dsa-tab-java" role="tab" aria-selected="true">Java Content' + (javaEntries.length ? ' (' + javaEntries.length + ')' : '') + '</button>' +
          '</div>';

        if (!jEntry) {
          container.innerHTML =
            '<section class="dsa-shell dsa-room-page">' +
            '  <div class="dsa-room-breadcrumb">' +
            '    <button type="button" class="dsa-back-btn" id="dsa-java-back-mod">← ' + esc(item.module_name) + '</button>' +
            '    <button type="button" class="dsa-back-btn" id="dsa-java-back-all">All Modules</button>' +
            '  </div>' +
            selectorBar +
            '  <div class="dsa-info-card"><h1>' + esc(item.item_title) + '</h1><p class="dsa-room-desc">No Java resource is currently assigned to this topic. Switch to <b>Striver A2Z Content</b> above to study the core topic.</p></div>' +
            '</section>';
          container.querySelector('#dsa-java-back-mod').addEventListener('click', function () { navTo('/dsa/module/' + item.module_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')); });
          container.querySelector('#dsa-java-back-all').addEventListener('click', function () { navTo('/dsa'); });
          container.querySelector('#dsa-tab-cpp').addEventListener('click', function () { DSA.renderLearningRoom(container, item.id); });
          return;
        }

        const conceptTabs = javaEntries.length > 1
          ? '<div class="dsa-inst-tabs">' + javaEntries.map(function (je, idx) {
              return '<button type="button" class="dsa-inst-tab' + (idx === activeJavaIdx ? ' is-active' : '') + '" data-java-idx="' + idx + '">' +
                '<span class="dsa-inst-name">' + esc(je.mapping_status) + '</span>' +
                '<span class="dsa-inst-title">' + esc(je.concept_title) + '</span>' +
                '</button>';
            }).join('') + '</div>'
          : '';

        function resourceCardHtml(res, label) {
          if (!res) return '';
          const st = classifyJavaResourceState(res);
          const playLabel = st.kind === 'playlist' ? ('Play ' + label + ' Playlist') : ('Play ' + label + ' in Room');
          const extLabel = st.kind === 'playlist' ? 'Open Playlist on YouTube ↗' : 'Open on YouTube ↗';
          return '' +
            '<div class="dsa-java-res-card">' +
            '  <div class="dsa-java-res-top"><span class="dsa-eyebrow">' + esc(label) + '</span><span class="dsa-java-status-tag ' + st.cls + '">' + esc(st.label) + '</span></div>' +
            '  <strong>' + esc(res.creator) + '</strong>' +
            '  <p class="dsa-java-res-title">' + esc(res.verifiedTitle || res.title) + '</p>' +
            '  <div class="dsa-java-res-actions">' +
            (st.playable ? '<button type="button" class="btn btn--mini btn--primary" data-play-java="' + esc(res.role) + '">' + esc(playLabel) + '</button>' : '') +
            (res.url ? '<a class="btn btn--mini" href="' + esc(res.url) + '" target="_blank" rel="noopener noreferrer">' + esc(extLabel) + '</a>' : '') +
            '  </div>' +
            '</div>';
        }

        const hasBoundedSeg = activeRes && activeRes.endSeconds != null && Number(activeRes.endSeconds) > (Number(activeRes.startSeconds) || 0);
        const segMetaLine = activeRes
          ? (hasBoundedSeg
              ? '<div class="dsa-seg-meta">Verified Segment: <b>' + formatTime(activeRes.startSeconds || 0) + ' – ' + formatTime(activeRes.endSeconds) + '</b></div>'
              : (activeRes.startSeconds > 0 ? '<div class="dsa-seg-meta">Starts at <b>' + formatTime(activeRes.startSeconds) + '</b></div>' : ''))
          : '';

        const playerSection = activeRes
          ? '<div class="dsa-player-card" id="dsa-java-player-card">' +
            '  <div class="dsa-player-toolbar">' +
            '    <div><span class="dsa-inst-badge">' + esc(activeRes.creator) + ' (Java)</span><span class="dsa-vid-title">' + esc(activeRes.title) + '</span>' +
            segMetaLine +
            '    </div>' +
            '    <button type="button" class="btn btn--mini" id="dsa-java-fs">Fullscreen Mode</button>' +
            '  </div>' +
            '  <div class="dsa-iframe-wrap">' +
            '    <div id="dsa-java-yt-host"></div>' +
            '    <div class="dsa-seg-overlay" id="dsa-java-seg-overlay" hidden>' +
            '      <p class="dsa-seg-done-title">Segment Complete</p>' +
            '      <p class="dsa-seg-done-sub">You reached the end of this verified Java segment.</p>' +
            '      <div class="dsa-seg-done-actions"><button type="button" class="btn btn--primary" id="dsa-java-seg-replay">Replay Segment</button></div>' +
            '    </div>' +
            '  </div>' +
            '</div>'
          : '<div class="dsa-player-card dsa-player-card--empty">' +
            '  <span class="dsa-eyebrow">RELEVANT VIDEO NOT VERIFIED YET</span>' +
            '  <p>Relevant video not verified yet for this Java concept. Switch to <b>Striver A2Z Content</b> above or use your personal Java notes.</p>' +
            '</div>';

        const modSlugJ = item.module_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

        container.innerHTML =
          '<section class="dsa-shell dsa-room-page" aria-label="Java Learning Room">' +
          '  <div class="dsa-room-breadcrumb">' +
          '    <button type="button" class="dsa-back-btn" id="dsa-java-back-mod">← ' + esc(item.module_name) + '</button>' +
          '    <button type="button" class="dsa-back-btn" id="dsa-java-back-all">All Modules</button>' +
          '    <button type="button" class="btn btn--mini fl-ai-launch-btn" id="dsa-java-ai">✦ Focusly AI</button>' +
          '  </div>' +
          selectorBar +
          conceptTabs +
          '  <div class="dsa-room-split">' +
          '    <div class="dsa-room-left">' +
          '      <div class="dsa-info-card">' +
          '        <div class="dsa-info-top">' +
          '          <span class="dsa-type-badge dsa-type-badge--question">JAVA · ' + esc(jEntry.difficulty.toUpperCase()) + '</span>' +
          (jEntry.origin_label ? '<span class="dsa-java-status-tag is-verified">' + esc(jEntry.origin_label) + '</span>' : '') +
          '          <span class="dsa-info-sub">' + esc(jEntry.excel_module) + ' · ' + esc(jEntry.excel_subsection) + '</span>' +
          '        </div>' +
          '        <h1 class="dsa-room-title">' + esc(jEntry.concept_title) + '</h1>' +
          '        <p class="dsa-room-desc"><b>Mapping (' + esc(jEntry.mapping_status) + '):</b> ' + esc(jEntry.mapping_explanation) + '</p>' +
          '        <div class="dsa-room-progress">' +
          '          <span class="dsa-status-pill dsa-status-pill--' + esc(jStatus) + '" id="dsa-java-pill">' + (jStatus === 'completed' ? 'Java Completed ✓' : (jStatus === 'in_progress' ? 'Java Attempted' : 'Java Not Started')) + '</span>' +
          '          <button type="button" class="btn btn--mini" id="dsa-java-attempt">' + (jStatus === 'in_progress' ? 'Clear Attempted' : 'Mark Attempted') + '</button>' +
          '          <button type="button" class="btn btn--mini btn--primary" id="dsa-java-complete">' + (jStatus === 'completed' ? 'Undo Java Completion' : 'Mark Java Completed ✓') + '</button>' +
          '        </div>' +
          '        <div class="dsa-java-res-grid">' +
          resourceCardHtml(primary, 'Primary Creator') +
          resourceCardHtml(backup, 'Backup Creator') +
          '        </div>' +
          '      </div>' +
          playerSection +
          '    </div>' +
          '    <div class="dsa-room-right">' +
          '      <aside class="dsa-notes-card">' +
          '        <div class="dsa-notes-head"><div><span class="dsa-eyebrow">INDEPENDENT JAVA NOTES</span><h2>Java Study Notes</h2></div><span class="dsa-notes-status" id="dsa-java-notes-status">' + (jNote ? 'Loaded from Supabase' : 'Ready') + '</span></div>' +
          '        <textarea id="dsa-java-notes-ta" class="dsa-notes-textarea" placeholder="Write Java implementation notes, Collections API usage, and complexity…">' + esc(jNote) + '</textarea>' +
          '        <div class="dsa-notes-actions"><button type="button" class="btn btn--primary" id="dsa-java-notes-save">Save Java Notes</button><button type="button" class="btn btn--mini dsa-notes-del" id="dsa-java-notes-del">Delete</button></div>' +
          '      </aside>' +
          '    </div>' +
          '  </div>' +
          '</section>';

        container.querySelector('#dsa-java-back-mod').addEventListener('click', function () { navTo('/dsa/module/' + modSlugJ); });
        container.querySelector('#dsa-java-back-all').addEventListener('click', function () { navTo('/dsa'); });
        container.querySelector('#dsa-tab-cpp').addEventListener('click', function () { DSA.renderLearningRoom(container, item.id); });
        container.querySelector('#dsa-java-ai').addEventListener('click', function () {
          if (window.FocuslyAI && FocuslyAI.open) {
            FocuslyAI.open({
              route: 'dsa-room',
              track: 'dsa',
              location: 'DSA Learning Room (Java Resources)',
              module: jEntry.excel_module,
              subsection: jEntry.excel_subsection,
              topic: jEntry.concept_title,
              itemType: 'java-concept',
              videoTitle: activeRes ? activeRes.title : '',
              segment: activeRes && activeRes.timestampGuide ? activeRes.timestampGuide : '',
              problemStatement: 'Java DSA Concept: ' + jEntry.concept_title + ' (Mapped to Striver: ' + item.item_title + ')'
            });
          }
        });

        container.querySelectorAll('[data-java-idx]').forEach(function (b) {
          b.addEventListener('click', function () {
            activeJavaIdx = Number(b.getAttribute('data-java-idx')) || 0;
            renderJavaLearningRoom();
          });
        });

        function mountJavaVideo(res) {
          cleanupPlayer();
          const st = classifyJavaResourceState(res);
          if (!st.playable) return;
          const overlay = container.querySelector('#dsa-java-seg-overlay');
          const replayBtn = container.querySelector('#dsa-java-seg-replay');
          if (overlay) overlay.hidden = true;

          ensureYouTubeAPI().then(function (YT) {
            const host = container.querySelector('#dsa-java-yt-host');
            if (!host) return;
            if (st.kind === 'playlist') {
              activeYtPlayer = new YT.Player('dsa-java-yt-host', {
                playerVars: { autoplay: 0, controls: 1, rel: 0, modestbranding: 1, listType: 'playlist', list: res.playlistId, origin: window.location.origin }
              });
              return;
            }
            const startSec = Math.max(0, Number(res.startSeconds) || 0);
            const endSec = (res.endSeconds != null && Number(res.endSeconds) > startSec) ? Number(res.endSeconds) : null;

            function startBoundsMonitor(player) {
              if (segmentMonitor) { clearInterval(segmentMonitor); segmentMonitor = null; }
              segmentMonitor = setInterval(function () {
                if (!player || typeof player.getCurrentTime !== 'function') return;
                const pState = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
                if (pState !== YT.PlayerState.PLAYING && pState !== YT.PlayerState.BUFFERING) return;
                const check = enforceSegmentBounds(player.getCurrentTime(), startSec, endSec);
                if (check.action === 'seek_start') {
                  player.seekTo(check.targetTime, true);
                } else if (check.action === 'complete') {
                  clearInterval(segmentMonitor);
                  segmentMonitor = null;
                  try { player.pauseVideo(); player.seekTo(check.targetTime, true); } catch (_) {}
                  if (overlay) overlay.hidden = false;
                }
              }, 250);
            }

            activeYtPlayer = new YT.Player('dsa-java-yt-host', {
              videoId: res.videoId,
              playerVars: Object.assign(
                { autoplay: 0, controls: 1, rel: 0, modestbranding: 1, start: startSec, origin: window.location.origin },
                endSec != null ? { end: endSec } : {}
              ),
              events: {
                onReady: function (ev) {
                  if (startSec > 0) ev.target.seekTo(startSec, true);
                },
                onStateChange: function (ev) {
                  if (ev.data === YT.PlayerState.PLAYING || ev.data === YT.PlayerState.BUFFERING) {
                    const check = enforceSegmentBounds(ev.target.getCurrentTime(), startSec, endSec);
                    if (check.action === 'seek_start') {
                      ev.target.seekTo(check.targetTime, true);
                    } else if (check.action === 'complete') {
                      ev.target.pauseVideo();
                      ev.target.seekTo(check.targetTime, true);
                      if (overlay) overlay.hidden = false;
                      return;
                    }
                    if (overlay) overlay.hidden = true;
                    startBoundsMonitor(ev.target);
                  } else if (ev.data === YT.PlayerState.ENDED && endSec != null) {
                    if (overlay) overlay.hidden = false;
                  }
                }
              }
            });

            if (replayBtn) {
              replayBtn.onclick = function () {
                if (overlay) overlay.hidden = true;
                if (activeYtPlayer && typeof activeYtPlayer.seekTo === 'function') {
                  activeYtPlayer.seekTo(startSec, true);
                  activeYtPlayer.playVideo();
                  startBoundsMonitor(activeYtPlayer);
                }
              };
            }
          }).catch(function () {});
        }

        if (activeRes) mountJavaVideo(activeRes);

        container.querySelectorAll('[data-play-java]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const role = btn.getAttribute('data-play-java');
            const targetRes = role === 'backup' ? backup : primary;
            if (isPlayableRes(targetRes)) {
              activeRes = targetRes;
              mountJavaVideo(targetRes);
            }
          });
        });

        const fsBtn = container.querySelector('#dsa-java-fs');
        if (fsBtn) {
          fsBtn.addEventListener('click', function () {
            jFullscreen = !jFullscreen;
            const pc = container.querySelector('#dsa-java-player-card');
            if (pc) pc.classList.toggle('is-fullscreen', jFullscreen);
            fsBtn.textContent = jFullscreen ? 'Compact Mode' : 'Fullscreen Mode';
          });
        }

        function syncJavaPill(st) {
          const pill = container.querySelector('#dsa-java-pill');
          const att = container.querySelector('#dsa-java-attempt');
          const cmp = container.querySelector('#dsa-java-complete');
          if (pill) {
            pill.className = 'dsa-status-pill dsa-status-pill--' + st;
            pill.textContent = st === 'completed' ? 'Java Completed ✓' : (st === 'in_progress' ? 'Java Attempted' : 'Java Not Started');
          }
          if (att) att.textContent = st === 'in_progress' ? 'Clear Attempted' : 'Mark Attempted';
          if (cmp) cmp.textContent = st === 'completed' ? 'Undo Java Completion' : 'Mark Java Completed ✓';
        }

        container.querySelector('#dsa-java-attempt').addEventListener('click', async function () {
          const cur = (javaRecordsCache[jEntry.id] && javaRecordsCache[jEntry.id].status) || 'not_started';
          const next = cur === 'in_progress' ? 'not_started' : 'in_progress';
          const r = await setJavaItemStatus(jEntry, next);
          if (r && r.ok) syncJavaPill(next);
        });
        container.querySelector('#dsa-java-complete').addEventListener('click', async function () {
          const cur = (javaRecordsCache[jEntry.id] && javaRecordsCache[jEntry.id].status) || 'not_started';
          const next = cur === 'completed' ? 'not_started' : 'completed';
          const r = await setJavaItemStatus(jEntry, next);
          if (r && r.ok) syncJavaPill(next);
        });

        const jTa = container.querySelector('#dsa-java-notes-ta');
        const jStEl = container.querySelector('#dsa-java-notes-status');
        async function saveJavaNotes(txt) {
          if (jStEl) jStEl.textContent = 'Saving…';
          const curSt = (javaRecordsCache[jEntry.id] && javaRecordsCache[jEntry.id].status) || 'not_started';
          if (window.FocuslyCloud && FocuslyCloud.saveLessonNote) {
            const r = await FocuslyCloud.saveLessonNote('dsa_java', jEntry.id, txt, curSt);
            if (r && r.ok) {
              javaRecordsCache[jEntry.id] = { status: curSt, notes: txt, updated_at: r.updatedAt };
              if (jStEl) jStEl.textContent = txt ? 'Saved to Supabase ✓' : 'Notes cleared';
              return;
            }
          }
          if (jStEl) jStEl.textContent = 'Save failed';
        }
        jTa.addEventListener('input', function () {
          if (jStEl) jStEl.textContent = 'Unsaved…';
          clearTimeout(jSaveTimer);
          jSaveTimer = setTimeout(function () { saveJavaNotes(jTa.value); }, 900);
        });
        container.querySelector('#dsa-java-notes-save').addEventListener('click', function () { clearTimeout(jSaveTimer); saveJavaNotes(jTa.value); });
        container.querySelector('#dsa-java-notes-del').addEventListener('click', function () { clearTimeout(jSaveTimer); jTa.value = ''; saveJavaNotes(''); });
      }

      const modSlug = item.module_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const rawVideos = (item.resources && item.resources.videos) || [];
      const videos = rawVideos.filter(function (v) {
        return v && v.track !== 'dsa_java' && v.verification_status !== 'verified_java_code_in_video';
      }).sort(function (a, b) {
        const aStriver = /striver|take u forward|raj vikramaditya/i.test(a.instructor || '') ? 0 : 1;
        const bStriver = /striver|take u forward|raj vikramaditya/i.test(b.instructor || '') ? 0 : 1;
        return aStriver - bStriver;
      });
      const platforms = (item.resources && item.resources.platforms) || [];
      let activeVideoIdx = 0;
      let isFullscreen = false;
      let saveTimer = null;

      if (window.FocuslyCloud && FocuslyCloud.logActivity) {
        FocuslyCloud.logActivity({
          type: 'item_opened',
          label: 'Opened "' + item.item_title + '"',
          moduleName: item.module_name,
          itemId: item.id,
          moduleSlug: modSlug
        });
      }

      function segmentMetaHtml(v) {
        const seg = parseSegment(v);
        if (!seg.validId) return '<span class="dsa-seg-meta">Invalid Video ID</span>';
        if (seg.segmented) {
          const dur = seg.end - seg.start;
          const mins = Math.max(1, Math.round(dur / 60));
          return '<span class="dsa-seg-meta">Segment: <b>' + formatTime(seg.start) + ' – ' + formatTime(seg.end) + '</b> (' + mins + ' min)</span>';
        }
        if (v.segment_status === 'pending_verification') {
          return '<span class="dsa-seg-meta">Full lecture (segment timestamps pending verification)</span>';
        }
        return seg.start > 0
          ? '<span class="dsa-seg-meta">Starts at ' + formatTime(seg.start) + '</span>'
          : '<span class="dsa-seg-meta">Full lecture</span>';
      }

      const videoTabsHtml = videos.map(function (v, idx) {
        return '<button type="button" class="dsa-inst-tab' + (idx === 0 ? ' is-active' : '') + '" data-vid-idx="' + idx + '">' +
          '<span class="dsa-inst-name">' + esc(v.instructor) + '</span>' +
          '<span class="dsa-inst-title">' + esc(v.title) + '</span>' +
          '</button>';
      }).join('');

      const activeVid = videos[0] || null;
      const playerHtml = activeVid
        ? '<div class="dsa-player-card" id="dsa-player-card">' +
          '  <div class="dsa-player-toolbar">' +
          '    <div>' +
          '      <span class="dsa-inst-badge" id="dsa-active-inst">' + esc(activeVid.instructor) + '</span>' +
          '      <span class="dsa-vid-title" id="dsa-active-vtitle">' + esc(activeVid.title) + '</span>' +
          '      <div id="dsa-seg-meta-wrap">' + segmentMetaHtml(activeVid) + '</div>' +
          '    </div>' +
          '    <button type="button" class="btn btn--mini dsa-mode-btn" id="dsa-toggle-fullscreen">Fullscreen Mode</button>' +
          '  </div>' +
          '  <div class="dsa-iframe-wrap" id="dsa-iframe-wrap">' +
          '    <div id="dsa-yt-player-host"></div>' +
          '    <div class="dsa-seg-overlay" id="dsa-seg-overlay" hidden>' +
          '      <p class="dsa-seg-done-title">Segment Complete</p>' +
          '      <p class="dsa-seg-done-sub" id="dsa-seg-done-sub">You reached the end of this topic segment.</p>' +
          '      <div class="dsa-seg-done-actions">' +
          '        <button type="button" class="btn btn--primary" id="dsa-seg-replay">Replay Segment</button>' +
          '      </div>' +
          '    </div>' +
          '    <div class="dsa-seg-error" id="dsa-seg-error" hidden>' +
          '      <p id="dsa-seg-error-msg">Video cannot be embedded here.</p>' +
          '      <a id="dsa-seg-ext-link" class="btn btn--mini" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a>' +
          '    </div>' +
          '  </div>' +
          (videos.length > 1 ? '<div class="dsa-inst-tabs" id="dsa-inst-tabs">' + videoTabsHtml + '</div>' : '') +
          '</div>'
        : '<div class="dsa-player-card dsa-player-card--empty">' +
          '  <span class="dsa-eyebrow">NO EMBEDDED LECTURE AVAILABLE</span>' +
          '  <p>No verified YouTube lecture is mapped for this item yet. Use the official resource link and personal notes editor.</p>' +
          '</div>';

      const platformLinksHtml = platforms.map(function (p) {
        if (Array.isArray(p.links) && p.links.length > 1) {
          return p.links.map(function (lk) {
            return '<a class="dsa-ext-pill" href="' + esc(lk.url) + '" target="_blank" rel="noopener noreferrer">' +
              platformIconSvg(p.platform) + '<span>' + esc(p.platform + ': ' + lk.label) + '</span></a>';
          }).join('');
        }
        return '<a class="dsa-ext-pill" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' +
          platformIconSvg(p.platform) + '<span>' + esc(p.platform) + '</span></a>';
      }).join('');

      const initialRec = records[item.id] || {};
      const initialNote = initialRec.notes || '';
      const currentStatus = initialRec.status || 'not_started';
      const isEligible = item.item_type === 'question' || item.item_type === 'theory';

      const progressControlsHtml = isEligible
        ? '<div class="dsa-room-progress" id="dsa-room-progress">' +
          '  <span class="dsa-status-pill dsa-status-pill--' + esc(currentStatus) + '" id="dsa-room-status-pill">' +
          (currentStatus === 'completed' ? 'Completed ✓' : (currentStatus === 'in_progress' ? 'Attempted' : 'Not Started')) +
          '  </span>' +
          '  <button type="button" class="btn btn--mini" id="dsa-room-mark-attempt">' +
          (currentStatus === 'in_progress' ? 'Clear Attempted' : 'Mark as Attempted') +
          '  </button>' +
          '  <button type="button" class="btn btn--mini btn--primary" id="dsa-room-mark-complete">' +
          (currentStatus === 'completed' ? 'Undo Completion' : 'Mark Completed ✓') +
          '  </button>' +
          '</div>'
        : '';

      const infoCardHtml =
        '<div class="dsa-info-card">' +
        '  <div class="dsa-info-top">' +
        '    <span class="dsa-type-badge dsa-type-badge--' + esc(item.item_type) + '">' + esc(item.item_type.toUpperCase()) + '</span>' +
        '    <span class="dsa-info-sub">' + esc(item.module_name) + (item.subsection_name ? ' · ' + esc(item.subsection_name) : '') + '</span>' +
        '  </div>' +
        '  <h1 class="dsa-room-title">' + esc(item.item_title) + '</h1>' +
        '  <p class="dsa-room-desc">' +
        (item.description ? esc(item.description) : (
          item.item_type === 'theory'
            ? 'Study this core concept from the official TakeUForward resource and capture your key takeaways in your personal notes.'
            : 'Attempt this problem on the official TakeUForward practice IDE or a verified external platform, and record your intuition and complexity notes.'
        )) +
        '  </p>' +
        '  <div class="dsa-room-links">' +
        '    <a class="btn btn--primary" href="' + esc(item.official_source_url) + '" target="_blank" rel="noopener noreferrer">' +
        (item.item_type === 'question' ? 'Practice on TakeUForward →' : 'Open Official TakeUForward Resource →') +
        '    </a>' +
        platformLinksHtml +
        '  </div>' +
        progressControlsHtml +
        '</div>';
      const notesHtml =
        '<aside class="dsa-notes-card" aria-label="Personal Notes">' +
        '  <div class="dsa-notes-head">' +
        '    <div>' +
        '      <span class="dsa-eyebrow">PERSONAL NOTES</span>' +
        '      <h2>Study Notes</h2>' +
        '    </div>' +
        '    <span class="dsa-notes-status" id="dsa-notes-status">' + (initialNote ? 'Loaded from Supabase' : 'Ready') + '</span>' +
        '  </div>' +
        '  <textarea id="dsa-notes-textarea" class="dsa-notes-textarea" placeholder="Write your intuition, edge cases, Java code snippets, and time/space complexity notes…">' + esc(initialNote) + '</textarea>' +
        '  <div class="dsa-notes-actions">' +
        '    <button type="button" class="btn btn--primary" id="dsa-notes-save">Save Notes</button>' +
        '    <button type="button" class="btn btn--mini dsa-notes-del" id="dsa-notes-delete">Delete Notes</button>' +
        '  </div>' +
        '</aside>';

      container.innerHTML =
        '<section class="dsa-shell dsa-room-page" aria-label="Learning Room">' +
        '  <div class="dsa-room-breadcrumb">' +
        '    <button type="button" class="dsa-back-btn" id="dsa-room-back-mod">← ' + esc(item.module_name) + '</button>' +
        '    <button type="button" class="dsa-back-btn" id="dsa-room-back-all">All Modules</button>' +
        '    <button type="button" class="btn btn--mini fl-ai-launch-btn" id="dsa-room-ai">✦ Focusly AI</button>' +
        '  </div>' +
        '  <div class="dsa-lang-selector" role="tablist" aria-label="DSA Content Track">' +
        '    <button type="button" class="dsa-lang-tab is-active" id="dsa-tab-cpp" role="tab" aria-selected="true">Striver A2Z Content</button>' +
        '    <button type="button" class="dsa-lang-tab" id="dsa-tab-java" role="tab" aria-selected="false">Java Content' + (javaEntries.length ? ' (' + javaEntries.length + ')' : '') + '</button>' +
        '  </div>' +
        '  <div class="dsa-room-split" id="dsa-room-split">' +
        '    <div class="dsa-room-left">' + infoCardHtml + playerHtml + '</div>' +
        '    <div class="dsa-room-right">' + notesHtml + '</div>' +
        '  </div>' +
        '</section>';

      container.querySelector('#dsa-tab-java').addEventListener('click', function () {
        renderJavaLearningRoom();
      });

      container.querySelector('#dsa-room-back-mod').addEventListener('click', function () {
        navTo('/dsa/module/' + modSlug);
      });
      container.querySelector('#dsa-room-back-all').addEventListener('click', function () {
        navTo('/dsa');
      });
      container.querySelector('#dsa-room-ai').addEventListener('click', function () {
        if (window.FocuslyAI && FocuslyAI.open) {
          const curVid = videos[activeVideoIdx] || activeVid || null;
          FocuslyAI.open({
            route: 'dsa-room',
            track: 'dsa',
            location: 'DSA Learning Room',
            module: item.module_name,
            subsection: item.subsection_name || '',
            topic: item.item_title,
            itemType: item.item_type,
            videoTitle: curVid ? curVid.title : '',
            segment: curVid && curVid.end_seconds ? (formatTime(curVid.start_seconds || 0) + ' - ' + formatTime(curVid.end_seconds)) : '',
            problemStatement: item.description || (item.item_title + ' (' + item.item_type + ')')
          });
        }
      });

      // Mount YouTube IFrame Player API with exact start/end segment control
      async function mountSegmentPlayer(v) {
        cleanupPlayer();
        const wrap = container.querySelector('#dsa-iframe-wrap');
        const overlay = container.querySelector('#dsa-seg-overlay');
        const errBox = container.querySelector('#dsa-seg-error');
        const errMsg = container.querySelector('#dsa-seg-error-msg');
        const extLink = container.querySelector('#dsa-seg-ext-link');
        const doneSub = container.querySelector('#dsa-seg-done-sub');
        if (!wrap) return;
        if (overlay) overlay.hidden = true;
        if (errBox) errBox.hidden = true;

        const seg = parseSegment(v);
        if (extLink) extLink.href = (v && v.url) ? v.url : 'https://www.youtube.com';

        if (!seg.validId) {
          if (errMsg) errMsg.textContent = 'Invalid or missing YouTube video ID.';
          if (errBox) errBox.hidden = false;
          return;
        }

        // Recreate fresh player host div for YT.Player
        const oldHost = container.querySelector('#dsa-yt-player-host');
        if (oldHost) {
          const fresh = document.createElement('div');
          fresh.id = 'dsa-yt-player-host';
          oldHost.replaceWith(fresh);
        }

        try {
          const YT = await ensureYouTubeAPI();
          let segmentCompleted = false;
          let lastGuardAt = 0;

          function enforceSegmentBounds() {
            if (!activeYtPlayer || typeof activeYtPlayer.getCurrentTime !== 'function') return;
            try {
              const state = activeYtPlayer.getPlayerState();
              if (state !== YT.PlayerState.PLAYING && state !== YT.PlayerState.PAUSED && state !== YT.PlayerState.BUFFERING) {
                return;
              }
              const cur = activeYtPlayer.getCurrentTime();
              const dur = typeof activeYtPlayer.getDuration === 'function' ? activeYtPlayer.getDuration() : 0;
              const now = Date.now();

              // Enforce lower bound: never allow playback or seeking before startSeconds
              if (seg.start > 0 && cur < seg.start - 0.5) {
                if (now - lastGuardAt > 450) {
                  lastGuardAt = now;
                  activeYtPlayer.seekTo(seg.start, true);
                }
                return;
              }

              // Enforce upper bound: pause at endSeconds and show Segment Complete overlay
              if (seg.segmented) {
                const effectiveEnd = (dur > 0 && seg.end > dur) ? dur : seg.end;
                if (cur >= effectiveEnd - 0.15) {
                  if (state === YT.PlayerState.PLAYING || cur > effectiveEnd + 0.5) {
                    activeYtPlayer.pauseVideo();
                  }
                  if (cur > effectiveEnd + 0.5 && (now - lastGuardAt > 450)) {
                    lastGuardAt = now;
                    activeYtPlayer.seekTo(effectiveEnd, true);
                  }
                  if (!segmentCompleted) {
                    segmentCompleted = true;
                    if (doneSub) doneSub.textContent = 'Segment (' + formatTime(seg.start) + ' – ' + formatTime(effectiveEnd) + ') finished. Replay or choose your next topic manually.';
                    if (overlay) overlay.hidden = false;
                  }
                }
              }
            } catch (_) {}
          }

          activeYtPlayer = new YT.Player('dsa-yt-player-host', {
            videoId: v.video_id,
            host: 'https://www.youtube-nocookie.com',
            playerVars: {
              start: seg.start,
              rel: 0,
              modestbranding: 1,
              playsinline: 1
            },
            events: {
              onReady: function (ev) {
                if (seg.start > 0) {
                  try { ev.target.seekTo(seg.start, true); } catch (_) {}
                }
                if (seg.segmented || seg.start > 0) {
                  segmentMonitor = setInterval(enforceSegmentBounds, 250);
                }
              },
              onStateChange: function (ev) {
                if (ev.data === YT.PlayerState.PLAYING && segmentCompleted) {
                  try {
                    const cur = activeYtPlayer.getCurrentTime();
                    const dur = typeof activeYtPlayer.getDuration === 'function' ? activeYtPlayer.getDuration() : 0;
                    const effectiveEnd = seg.segmented ? ((dur > 0 && seg.end > dur) ? dur : seg.end) : Infinity;
                    if (cur < effectiveEnd - 0.5) {
                      segmentCompleted = false;
                      if (overlay) overlay.hidden = true;
                    }
                  } catch (_) {}
                }
                enforceSegmentBounds();
              },
              onError: function (ev) {
                const reasons = {
                  2: 'Invalid YouTube video ID.',
                  5: 'HTML5 player error for this video.',
                  100: 'This video is unavailable or private.',
                  101: 'Video embedding is disabled by the uploader.',
                  150: 'Video embedding is disabled by the uploader.'
                };
                if (errMsg) errMsg.textContent = reasons[ev.data] || 'Unable to play video inside Focusly.';
                if (errBox) errBox.hidden = false;
              }
            }
          });

          const replayBtn = container.querySelector('#dsa-seg-replay');
          if (replayBtn) {
            replayBtn.onclick = function () {
              segmentCompleted = false;
              lastGuardAt = Date.now();
              if (overlay) overlay.hidden = true;
              if (activeYtPlayer && typeof activeYtPlayer.seekTo === 'function') {
                activeYtPlayer.seekTo(seg.start, true);
                activeYtPlayer.playVideo();
              }
            };
          }
        } catch (err) {
          if (errMsg) errMsg.textContent = err && err.message ? err.message : 'YouTube player failed to load.';
          if (errBox) errBox.hidden = false;
        }
      }

      if (activeVid) mountSegmentPlayer(activeVid);

      // Instructor video switching inside embedded player
      const tabs = container.querySelector('#dsa-inst-tabs');
      if (tabs) {
        tabs.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-vid-idx]');
          if (!btn) return;
          activeVideoIdx = Number(btn.getAttribute('data-vid-idx')) || 0;
          const v = videos[activeVideoIdx];
          if (!v) return;
          const instEl = container.querySelector('#dsa-active-inst');
          const titleEl = container.querySelector('#dsa-active-vtitle');
          const metaWrap = container.querySelector('#dsa-seg-meta-wrap');
          if (instEl) instEl.textContent = v.instructor;
          if (titleEl) titleEl.textContent = v.title;
          if (metaWrap) metaWrap.innerHTML = segmentMetaHtml(v);
          Array.prototype.forEach.call(tabs.querySelectorAll('.dsa-inst-tab'), function (el, i) {
            el.classList.toggle('is-active', i === activeVideoIdx);
          });
          mountSegmentPlayer(v);
        });
      }

      // Compact / Fullscreen mode toggle
      const fsBtn = container.querySelector('#dsa-toggle-fullscreen');
      const playerCard = container.querySelector('#dsa-player-card');
      if (fsBtn && playerCard) {
        fsBtn.addEventListener('click', function () {
          isFullscreen = !isFullscreen;
          playerCard.classList.toggle('is-fullscreen', isFullscreen);
          fsBtn.textContent = isFullscreen ? 'Compact Mode' : 'Fullscreen Mode';
        });
      }

      // Explicit Progress Controls in Learning Room
      const roomPill = container.querySelector('#dsa-room-status-pill');
      const roomAttemptBtn = container.querySelector('#dsa-room-mark-attempt');
      const roomCompleteBtn = container.querySelector('#dsa-room-mark-complete');

      function syncRoomProgressUI(st) {
        if (roomPill) {
          roomPill.className = 'dsa-status-pill dsa-status-pill--' + st;
          roomPill.textContent = st === 'completed' ? 'Completed ✓' : (st === 'in_progress' ? 'Attempted' : 'Not Started');
        }
        if (roomAttemptBtn) {
          roomAttemptBtn.textContent = st === 'in_progress' ? 'Clear Attempted' : 'Mark as Attempted';
        }
        if (roomCompleteBtn) {
          roomCompleteBtn.textContent = st === 'completed' ? 'Undo Completion' : 'Mark Completed ✓';
        }
      }

      if (roomAttemptBtn) {
        roomAttemptBtn.addEventListener('click', async function () {
          const cur = statusOf(recordsCache, item.id);
          const next = cur === 'in_progress' ? 'not_started' : 'in_progress';
          const res = await setItemStatus(item, next);
          if (res && res.ok) syncRoomProgressUI(next);
        });
      }

      if (roomCompleteBtn) {
        roomCompleteBtn.addEventListener('click', async function () {
          const cur = statusOf(recordsCache, item.id);
          const next = cur === 'completed' ? 'not_started' : 'completed';
          const res = await setItemStatus(item, next);
          if (res && res.ok) syncRoomProgressUI(next);
        });
      }

      // Personal Notes Persistence (focusly.lessons via FocuslyCloud — preserves item status!)
      const textarea = container.querySelector('#dsa-notes-textarea');
      const statusEl = container.querySelector('#dsa-notes-status');
      const saveBtn = container.querySelector('#dsa-notes-save');
      const delBtn = container.querySelector('#dsa-notes-delete');

      async function persistNotes(text) {
        if (statusEl) statusEl.textContent = 'Saving…';
        if (window.FocuslyCloud && FocuslyCloud.saveLessonNote) {
          const curStatus = statusOf(recordsCache, item.id);
          const hadNote = !!(recordsCache[item.id] && recordsCache[item.id].notes);
          const res = await FocuslyCloud.saveLessonNote('dsa', item.id, text, curStatus);
          if (res && res.ok) {
            recordsCache[item.id] = {
              status: curStatus,
              notes: text,
              completed_at: (recordsCache[item.id] && recordsCache[item.id].completed_at) || null,
              updated_at: res.updatedAt
            };
            if (statusEl) statusEl.textContent = text ? 'Saved to Supabase ✓' : 'Notes cleared';
            if (text && FocuslyCloud.logActivity) {
              FocuslyCloud.logActivity({
                type: hadNote ? 'notes_updated' : 'notes_created',
                label: (hadNote ? 'Updated notes for "' : 'Created notes for "') + item.item_title + '"',
                moduleName: item.module_name,
                itemId: item.id,
                moduleSlug: modSlug
              });
            }
            return;
          }
          if (statusEl) statusEl.textContent = 'Save failed: ' + (res && res.reason ? res.reason : 'error');
        }
      }

      if (textarea) {
        textarea.addEventListener('input', function () {
          if (statusEl) statusEl.textContent = 'Unsaved changes…';
          clearTimeout(saveTimer);
          saveTimer = setTimeout(function () {
            persistNotes(textarea.value);
          }, 900);
        });
      }

      if (saveBtn && textarea) {
        saveBtn.addEventListener('click', function () {
          clearTimeout(saveTimer);
          persistNotes(textarea.value);
        });
      }

      if (delBtn && textarea) {
        delBtn.addEventListener('click', async function () {
          clearTimeout(saveTimer);
          textarea.value = '';
          if (statusEl) statusEl.textContent = 'Deleting…';
          if (window.FocuslyCloud && FocuslyCloud.deleteLessonNote) {
            const curStatus = statusOf(recordsCache, item.id);
            const res = await FocuslyCloud.deleteLessonNote('dsa', item.id, curStatus);
            if (res && res.ok) {
              if (recordsCache[item.id]) recordsCache[item.id].notes = '';
              if (statusEl) statusEl.textContent = 'Deleted from Supabase';
              return;
            }
          }
          if (statusEl) statusEl.textContent = 'Delete failed';
        });
      }
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  DSA.clearNotesCache = function () {
    cleanupPlayer();
    recordsCache = {};
    recordsLoaded = false;
    javaRecordsCache = {};
    javaRecordsLoaded = false;
  };

  DSA.loadCatalog = loadCatalog;
  DSA.loadJavaCatalog = loadJavaCatalog;
  DSA.ensureRecordsLoaded = ensureRecordsLoaded;
  DSA.ensureJavaRecordsLoaded = ensureJavaRecordsLoaded;
  DSA.computeAnalytics = computeAnalytics;
  DSA.cleanupPlayer = cleanupPlayer;
  DSA._parseSegment = parseSegment;
  DSA._enforceSegmentBounds = enforceSegmentBounds;
  DSA._formatTime = formatTime;

  window.FocuslyDSA = DSA;
}());
