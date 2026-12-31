/* ============================================================================
   FOCUSLY · profile.js
   Phase 4: User Profile & Persistent DSA Progress Analytics
   Reads canonical progress from focusly.lessons via FocuslyDSA + FocuslyCloud.
   ========================================================================== */
(function () {
  'use strict';

  const Profile = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function navTo(path) {
    if (window.FocuslyApp && FocuslyApp.goPath) {
      FocuslyApp.goPath(path);
    }
  }

  function buildDonutSvg(completed, attempted, notStarted) {
    const total = completed + attempted + notStarted;
    const r = 56;
    const circ = 2 * Math.PI * r;
    if (total === 0) {
      return '<svg viewBox="0 0 140 140" class="prof-donut-svg"><circle cx="70" cy="70" r="56" fill="none" stroke="rgba(248,250,252,0.12)" stroke-width="16"/></svg>';
    }
    const lenDone = (completed / total) * circ;
    const lenAtt = (attempted / total) * circ;
    const pct = Math.round((completed / total) * 100);

    return '' +
      '<svg viewBox="0 0 140 140" class="prof-donut-svg" role="img" aria-label="Practice question status breakdown">' +
      '  <circle cx="70" cy="70" r="' + r + '" fill="none" stroke="rgba(248,250,252,0.1)" stroke-width="16" />' +
      (lenAtt > 0
        ? '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="#f59e0b" stroke-width="16" stroke-dasharray="' +
          lenAtt.toFixed(2) + ' ' + circ.toFixed(2) + '" stroke-dashoffset="' + (-lenDone).toFixed(2) + '" transform="rotate(-90 70 70)" />'
        : '') +
      (lenDone > 0
        ? '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="#2563EB" stroke-width="16" stroke-dasharray="' +
          lenDone.toFixed(2) + ' ' + circ.toFixed(2) + '" transform="rotate(-90 70 70)" />'
        : '') +
      '  <text x="70" y="67" text-anchor="middle" class="prof-donut-pct">' + pct + '%</text>' +
      '  <text x="70" y="84" text-anchor="middle" class="prof-donut-lbl">Solved</text>' +
      '</svg>';
  }

  Profile.render = async function (container, user) {
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading Profile &amp; DSA Analytics…</p></section>';
    try {
      const DSA = window.FocuslyDSA;
      const Cloud = window.FocuslyCloud;
      if (!DSA) throw new Error('DSA module unavailable.');

      const goals = (user && Array.isArray(user.goals) && user.goals.length) ? user.goals : ['dsa'];
      const hasDsa = goals.indexOf('dsa') >= 0;
      const hasFlutter = goals.indexOf('flutter') >= 0;

      const [catalog, records, actRes, flBundle] = await Promise.all([
        DSA.loadCatalog(),
        DSA.ensureRecordsLoaded(true),
        (Cloud && Cloud.loadActivity) ? Cloud.loadActivity() : Promise.resolve({ ok: true, events: [] }),
        (hasFlutter && window.FocuslyFlutter)
          ? Promise.all([FocuslyFlutter.loadCatalog(), FocuslyFlutter.ensureLoaded(true)]).then(function (arr) {
              return FocuslyFlutter.computeAnalytics(arr[0], arr[1].records, arr[1].state);
            }).catch(function () { return null; })
          : Promise.resolve(null)
      ]);
      const stats = DSA.computeAnalytics(catalog, records);
      const events = (actRes && actRes.events) || [];
      const goalLabels = goals.map(function (g) {
        return g === 'dsa' ? 'DSA with Java' : (g === 'flutter' ? 'Flutter Development' : g);
      }).join(' · ');

      const hasDifficulty = (catalog.items || []).some(function (it) { return it.difficulty != null; });

      const userInfoHtml =
        '<section class="prof-card prof-user-card">' +
        '  <div class="prof-user-head">' +
        '    <div class="prof-avatar-circle">' + esc(String((user && user.name) || 'A').charAt(0).toUpperCase()) + '</div>' +
        '    <div>' +
        '      <span class="dsa-eyebrow">AIMER PROFILE</span>' +
        '      <h1 class="prof-name">' + esc((user && user.name) || 'Aimer') + '</h1>' +
        '      <p class="prof-email">' + esc((user && user.email) || '') + '</p>' +
        '    </div>' +
        '  </div>' +
        '  <dl class="prof-meta-grid">' +
        '    <div><dt>Learning Goal</dt><dd>' + esc(goalLabels) + '</dd></div>' +
        '    <div><dt>Language</dt><dd>' + (goals.indexOf('dsa') >= 0 ? 'Java' : 'Dart / Flutter') + '</dd></div>' +
        '    <div><dt>Member Since</dt><dd>' + (user && user.createdAt ? esc(new Date(user.createdAt).toLocaleDateString()) : '—') + '</dd></div>' +
        '  </dl>' +
        '</section>';

      const overviewHtml =
        '<section class="prof-card prof-overview-card">' +
        '  <span class="dsa-eyebrow">DSA JOURNEY OVERVIEW</span>' +
        '  <p class="prof-denom-note">Calculated from ' + stats.totalEligible + ' eligible items (' + stats.totalQuestions + ' practice questions + ' + stats.totalTheory + ' theory; 16 module contests excluded).</p>' +
        '  <div class="prof-kpi-grid">' +
        '    <div class="prof-kpi"><b>' + stats.completedItems + ' / ' + stats.totalEligible + '</b><span>Items Completed (' + stats.overallPct + '%)</span></div>' +
        '    <div class="prof-kpi"><b>' + stats.completedQuestions + ' / ' + stats.totalQuestions + '</b><span>Questions Solved</span></div>' +
        '    <div class="prof-kpi"><b>' + stats.attemptedQuestions + '</b><span>Questions Attempted</span></div>' +
        '    <div class="prof-kpi"><b>' + stats.studiedTheory + ' / ' + stats.totalTheory + '</b><span>Theory Topics Studied</span></div>' +
        '    <div class="prof-kpi"><b>' + stats.completedModules + ' / ' + stats.totalModules + '</b><span>Modules Completed</span></div>' +
        '    <div class="prof-kpi"><b>' + stats.inProgressModules + '</b><span>Modules In Progress</span></div>' +
        '  </div>' +
        '</section>';

      const donutHtml =
        '<section class="prof-card prof-donut-card">' +
        '  <span class="dsa-eyebrow">PRACTICE QUESTION STATUS (' + stats.totalQuestions + ' QUESTIONS)</span>' +
        '  <div class="prof-donut-wrap">' +
        buildDonutSvg(stats.completedQuestions, stats.attemptedQuestions, stats.notStartedQuestions) +
        '    <ul class="prof-donut-legend">' +
        '      <li><span class="prof-dot prof-dot--done"></span><span>Completed</span><b>' + stats.completedQuestions + '</b></li>' +
        '      <li><span class="prof-dot prof-dot--att"></span><span>Attempted (Not Completed)</span><b>' + stats.attemptedQuestions + '</b></li>' +
        '      <li><span class="prof-dot prof-dot--todo"></span><span>Not Started</span><b>' + stats.notStartedQuestions + '</b></li>' +
        '    </ul>' +
        '  </div>' +
        (stats.completedQuestions === 0 && stats.attemptedQuestions === 0
          ? '<p class="prof-empty-note">No practice questions started yet. Open any module in the DSA Roadmap to begin.</p>'
          : '') +
        '</section>';

      const modulesHtml =
        '<section class="prof-card prof-modules-card">' +
        '  <span class="dsa-eyebrow">MODULE-WISE PROGRESS (ALL 20 MODULES)</span>' +
        '  <div class="prof-mod-list">' +
        stats.modules.map(function (m) {
          return '' +
            '<div class="prof-mod-row">' +
            '  <div class="prof-mod-top">' +
            '    <button type="button" class="prof-mod-link" data-nav-path="/dsa/module/' + esc(m.slug) + '">' +
            String(m.order).padStart(2, '0') + '. ' + esc(m.name) +
            '    </button>' +
            '    <span class="prof-mod-nums">' + m.completed + ' / ' + m.total + ' (' + m.pct + '%)</span>' +
            '  </div>' +
            '  <div class="prof-bar"><span style="width:' + m.pct + '%;background:' + esc(m.accent) + '"></span></div>' +
            '</div>';
        }).join('') +
        '  </div>' +
        '</section>';

      const allSubsections = stats.modules.reduce(function (acc, m) {
        return acc.concat(m.subsections);
      }, []);

      function renderTopicsList(filter) {
        const filtered = allSubsections.filter(function (s) {
          if (filter === 'incomplete') return s.completed < s.total;
          if (filter === 'in_progress') return (s.completed > 0 || s.inProgress > 0) && s.completed < s.total;
          if (filter === 'completed') return s.completed === s.total;
          return true;
        });
        if (!filtered.length) return '<p class="prof-empty-note">No subsections match this filter yet.</p>';
        return filtered.map(function (s) {
          return '' +
            '<div class="prof-topic-row">' +
            '  <div class="prof-topic-info">' +
            '    <button type="button" class="prof-topic-link" data-nav-path="/dsa/module/' + esc(s.moduleSlug) + '">' + esc(s.name) + '</button>' +
            '    <span class="prof-topic-mod">' + esc(s.moduleName) + '</span>' +
            '  </div>' +
            '  <div class="prof-topic-right">' +
            '    <span class="prof-mod-nums">' + s.completed + ' / ' + s.total + ' (' + s.pct + '%)</span>' +
            '  </div>' +
            '</div>';
        }).join('');
      }

      const topicsHtml =
        '<section class="prof-card prof-topics-card">' +
        '  <div class="prof-topics-head">' +
        '    <span class="dsa-eyebrow">TOPIC-WISE PROGRESS (' + allSubsections.length + ' SUBSECTIONS)</span>' +
        '    <div class="prof-filter-pills" id="prof-topic-filters">' +
        '      <button type="button" class="prof-filter is-active" data-tfilter="all">All</button>' +
        '      <button type="button" class="prof-filter" data-tfilter="in_progress">In Progress</button>' +
        '      <button type="button" class="prof-filter" data-tfilter="incomplete">Incomplete</button>' +
        '      <button type="button" class="prof-filter" data-tfilter="completed">Completed</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="prof-topics-list" id="prof-topics-list">' + renderTopicsList('all') + '</div>' +
        '</section>';

      const activityHtml =
        '<section class="prof-card prof-activity-card">' +
        '  <span class="dsa-eyebrow">RECENT LEARNING ACTIVITY</span>' +
        (events.length
          ? '<ul class="prof-act-list">' + events.slice(0, 20).map(function (ev) {
              const target = ev.itemId ? ('/dsa/room/' + ev.itemId) : (ev.moduleSlug ? '/dsa/module/' + ev.moduleSlug : '/dsa');
              return '' +
                '<li class="prof-act-item">' +
                '  <div>' +
                '    <button type="button" class="prof-act-link" data-nav-path="' + esc(target) + '">' + esc(ev.label) + '</button>' +
                (ev.moduleName ? '<span class="prof-act-mod">' + esc(ev.moduleName) + '</span>' : '') +
                '  </div>' +
                '  <time class="prof-act-time">' + esc(new Date(ev.at).toLocaleString()) + '</time>' +
                '</li>';
            }).join('') + '</ul>'
          : '<p class="prof-empty-note">No learning activity recorded yet. Open a topic, write notes, or mark an item attempted/completed to see your genuine timeline here.</p>') +
        '</section>';

      const flutterAnalyticsHtml = flBundle
        ? '<section class="prof-card prof-flutter-card" style="grid-column:span 12">' +
          '  <span class="dsa-eyebrow">FLUTTER DEVELOPMENT ANALYTICS</span>' +
          '  <div class="fl-summary-grid" style="margin-top:10px">' +
          '    <div class="prof-kpi"><b>' + flBundle.overallPct + '%</b><span>Topics (' + flBundle.completedTopics + '/' + flBundle.totalTopics + ')</span></div>' +
          '    <div class="prof-kpi"><b>' + flBundle.completedModules + ' / ' + flBundle.totalModules + '</b><span>Modules Passed</span></div>' +
          '    <div class="prof-kpi"><b>' + flBundle.projectsDone + ' / ' + flBundle.totalProjects + '</b><span>Projects Completed</span></div>' +
          '    <div class="prof-kpi"><b>' + flBundle.modules.filter(function (m) { return m.quiz && m.quiz.attempts && m.quiz.attempts.length; }).length + '</b><span>Assessments Attempted</span></div>' +
          '  </div>' +
          '  <div class="prof-mod-list" style="margin-top:14px">' +
          flBundle.modules.map(function (m) {
            const q = m.quiz || {};
            const qTxt = q.bestScore != null ? ('Best: ' + q.bestScore + '% · ' + (q.attempts ? q.attempts.length : 0) + ' tries') : 'Not attempted';
            const weakTxt = (q.weakConcepts && q.weakConcepts.length) ? (' · Weak: ' + q.weakConcepts.join(', ')) : '';
            return '<div class="prof-mod-row"><div class="prof-mod-top"><button type="button" class="prof-mod-link" data-nav-path="/flutter/module/' + esc(m.slug) + '">' +
              String(m.order).padStart(2, '0') + '. ' + esc(m.name) + '</button><span class="prof-mod-nums">' +
              m.completed + '/' + m.total + ' topics · ' + esc(qTxt + weakTxt) + '</span></div>' +
              '<div class="prof-bar"><span style="width:' + m.pct + '%;background:' + esc(m.accent) + '"></span></div></div>';
          }).join('') +
          '  </div>' +
          '</section>'
        : '';

      let activeTrack = hasDsa ? 'dsa' : 'flutter';

      function paintProfileView() {
        const trackCardsHtml =
          '<section class="prof-track-switcher" aria-label="Select Track Analytics">' +
          (hasDsa
            ? '<button type="button" class="prof-track-btn' + (activeTrack === 'dsa' ? ' is-active' : '') + '" data-prof-track="dsa">' +
              '<span class="dsa-eyebrow">TRACK 01</span><b>DSA</b><span>' + stats.completedItems + ' / ' + stats.totalEligible + ' items (' + stats.overallPct + '%)</span>' +
              '</button>'
            : '') +
          (hasFlutter && flBundle
            ? '<button type="button" class="prof-track-btn' + (activeTrack === 'flutter' ? ' is-active' : '') + '" data-prof-track="flutter">' +
              '<span class="dsa-eyebrow">TRACK 02</span><b>Flutter Development</b><span>' + flBundle.completedTopics + ' / ' + flBundle.totalTopics + ' topics (' + flBundle.overallPct + '%)</span>' +
              '</button>'
            : '') +
          '</section>';

        const trackBodyHtml = activeTrack === 'flutter'
          ? flutterAnalyticsHtml
          : (hasDsa ? (overviewHtml + donutHtml + modulesHtml + topicsHtml) : '');

        container.innerHTML =
          '<section class="dsa-shell prof-page" aria-label="User Profile and Analytics">' +
          '  <div class="prof-top-nav">' +
          '    <button type="button" class="dsa-back-btn" id="prof-back-mountain">← Back to Mountain World</button>' +
          '    <div style="display:flex;gap:8px;flex-wrap:wrap">' +
          (hasDsa ? '<button type="button" class="btn btn--mini btn--primary" id="prof-open-dsa">Open DSA Roadmap →</button>' : '') +
          (hasFlutter ? '<button type="button" class="btn btn--mini btn--primary" id="prof-open-fl">Open Flutter Track →</button>' : '') +
          '    </div>' +
          '  </div>' +
          '  <div class="prof-grid">' +
          userInfoHtml +
          '<div style="grid-column:span 7">' + trackCardsHtml + '</div>' +
          trackBodyHtml +
          activityHtml +
          '  </div>' +
          '</section>';

        container.querySelector('#prof-back-mountain').addEventListener('click', function () {
          navTo('/dashboard');
        });
        const openDsaBtn = container.querySelector('#prof-open-dsa');
        if (openDsaBtn) openDsaBtn.addEventListener('click', function () { navTo('/dsa'); });
        const openFlBtn = container.querySelector('#prof-open-fl');
        if (openFlBtn) openFlBtn.addEventListener('click', function () { navTo('/flutter'); });
      }

      paintProfileView();

      container.addEventListener('click', function (e) {
        const trackBtn = e.target.closest('[data-prof-track]');
        if (trackBtn) {
          activeTrack = trackBtn.getAttribute('data-prof-track');
          paintProfileView();
          return;
        }
        const navBtn = e.target.closest('[data-nav-path]');
        if (navBtn) {
          navTo(navBtn.getAttribute('data-nav-path'));
          return;
        }
        const fBtn = e.target.closest('[data-tfilter]');
        if (fBtn) {
          const f = fBtn.getAttribute('data-tfilter');
          Array.prototype.forEach.call(container.querySelectorAll('[data-tfilter]'), function (el) {
            el.classList.toggle('is-active', el === fBtn);
          });
          const listEl = container.querySelector('#prof-topics-list');
          if (listEl) listEl.innerHTML = renderTopicsList(f);
        }
      });
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  window.FocuslyProfile = Profile;
}());
