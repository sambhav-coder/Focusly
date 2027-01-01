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

      const [catalog, records, actRes, flBundle, badgesRes] = await Promise.all([
        DSA.loadCatalog(),
        DSA.ensureRecordsLoaded(true),
        (Cloud && Cloud.loadActivity) ? Cloud.loadActivity() : Promise.resolve({ ok: true, events: [] }),
        (hasFlutter && window.FocuslyFlutter)
          ? Promise.all([FocuslyFlutter.loadCatalog(), FocuslyFlutter.ensureLoaded(true)]).then(function (arr) {
              return FocuslyFlutter.computeAnalytics(arr[0], arr[1].records, arr[1].state);
            }).catch(function () { return null; })
          : Promise.resolve(null),
        (Cloud && Cloud.loadBadges) ? Cloud.loadBadges() : Promise.resolve({ ok: true, badges: [] })
      ]);
      const stats = DSA.computeAnalytics(catalog, records);
      const events = (actRes && actRes.events) || [];
      const goalLabels = goals.map(function (g) {
        return g === 'dsa' ? 'DSA with Java' : (g === 'flutter' ? 'Flutter Development' : g);
      }).join(' · ');

      const coursesForBadges = [];
      if (hasDsa) {
        coursesForBadges.push({
          courseId: 'dsa',
          courseName: 'DSA with Java',
          completedModules: stats.completedModules,
          totalModules: stats.totalModules,
          pct: stats.overallPct
        });
      }
      if (hasFlutter && flBundle) {
        coursesForBadges.push({
          courseId: 'flutter',
          courseName: 'Flutter Development',
          completedModules: flBundle.completedModules,
          totalModules: flBundle.totalModules,
          pct: flBundle.overallPct
        });
      }

      const existingBadges = (badgesRes && badgesRes.badges) || [];
      const badgeEval = window.FocuslyBadges
        ? FocuslyBadges.evaluateCourses(coursesForBadges, existingBadges)
        : { earnedList: existingBadges, newlyEarned: [], progressByCourse: [] };

      if (badgeEval.newlyEarned && badgeEval.newlyEarned.length && Cloud && Cloud.syncBadges) {
        Cloud.syncBadges(badgeEval.newlyEarned).catch(function () {});
      }

      const currentAvatarUrl = (user && (user.avatarUrl || user.photoDataUrl)) || '';
      const defaultSlug = (user && user.publicSlug) || (Cloud && Cloud.slugify ? Cloud.slugify(user && user.name, user && user.id) : 'aimer');
      let shareState = {
        isPublic: Boolean(user && user.isPublic),
        publicSlug: defaultSlug,
        bio: (user && user.bio) || '',
        showAvatar: user ? user.showAvatarPublic !== false : true,
        showCourses: user ? user.showCoursesPublic !== false : true,
        showBadges: user ? user.showBadgesPublic !== false : true
      };

      const userInfoHtml =
        '<section class="prof-card prof-user-card">' +
        '  <div class="prof-user-head">' +
        '    <div class="prof-avatar-wrap">' +
        '      <div class="prof-avatar-circle" id="prof-avatar-preview">' +
        (currentAvatarUrl
          ? '<img src="' + esc(currentAvatarUrl) + '" alt="Profile picture" class="prof-avatar-img" />'
          : esc(String((user && user.name) || 'A').charAt(0).toUpperCase())) +
        '      </div>' +
        '      <button type="button" class="btn btn--mini prof-avatar-edit-btn" id="prof-edit-avatar">Edit Photo</button>' +
        '    </div>' +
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

      const achievementsHtml = window.FocuslyBadges
        ? FocuslyBadges.renderAchievementsSection(badgeEval)
        : '';

      function buildShareHtml() {
        const shareUrl = window.location.origin + '/u/' + shareState.publicSlug;
        return '' +
          '<section class="prof-card prof-share-card" style="grid-column:span 12">' +
          '  <div class="prof-share-head">' +
          '    <div><span class="dsa-eyebrow">SHARE MY PROFILE</span><h2 class="prof-share-title">Public Focusly Profile</h2></div>' +
          '    <label class="prof-toggle">' +
          '      <input type="checkbox" id="prof-share-toggle" ' + (shareState.isPublic ? 'checked' : '') + ' />' +
          '      <span>' + (shareState.isPublic ? 'Public Sharing Enabled' : 'Private (Hidden)') + '</span>' +
          '    </label>' +
          '  </div>' +
          '  <div class="prof-share-grid">' +
          '    <label class="field"><span class="field__label">Public URL Slug</span>' +
          '      <div class="prof-slug-wrap"><span>' + esc(window.location.origin) + '/u/</span><input type="text" id="prof-share-slug" value="' + esc(shareState.publicSlug) + '" placeholder="your-name" /></div>' +
          '    </label>' +
          '    <label class="field"><span class="field__label">Public Bio (Optional)</span>' +
          '      <input type="text" id="prof-share-bio" maxlength="240" value="' + esc(shareState.bio) + '" placeholder="Mastering DSA & Flutter on Focusly" />' +
          '    </label>' +
          '  </div>' +
          '  <div class="prof-share-checks">' +
          '    <label><input type="checkbox" id="prof-vis-avatar" ' + (shareState.showAvatar ? 'checked' : '') + ' /> Show Profile Picture</label>' +
          '    <label><input type="checkbox" id="prof-vis-courses" ' + (shareState.showCourses ? 'checked' : '') + ' /> Show Course Progress</label>' +
          '    <label><input type="checkbox" id="prof-vis-badges" ' + (shareState.showBadges ? 'checked' : '') + ' /> Show Earned Badges</label>' +
          '  </div>' +
          '  <div class="prof-share-actions">' +
          '    <button type="button" class="btn btn--mini btn--primary" id="prof-share-save">Save Sharing Settings</button>' +
          '    <button type="button" class="btn btn--mini" id="prof-share-copy" ' + (!shareState.isPublic ? 'disabled' : '') + '>Copy Profile Link</button>' +
          (navigator.share ? '<button type="button" class="btn btn--mini" id="prof-share-native" ' + (!shareState.isPublic ? 'disabled' : '') + '>Share…</button>' : '') +
          '    <button type="button" class="btn btn--mini" id="prof-share-preview">Preview Public Profile ↗</button>' +
          '  </div>' +
          '  <p class="prof-share-status" id="prof-share-status">' + (shareState.isPublic ? ('Live at: ' + esc(shareUrl)) : 'Enable public sharing to activate your shareable URL.') + '</p>' +
          '</section>';
      }

      let activeTrack = hasDsa ? 'dsa' : 'flutter';

      function bindAvatarEditor() {
        const editBtn = container.querySelector('#prof-edit-avatar');
        if (!editBtn) return;
        editBtn.addEventListener('click', function () {
          const modal = document.createElement('div');
          modal.className = 'reg prof-avatar-modal';
          modal.innerHTML =
            '<div class="reg__head">' +
            '  <span class="eyebrow">PROFILE PICTURE</span>' +
            '  <h2 class="reg__title">Customize Avatar</h2>' +
            '  <p class="muted">Select a JPG, PNG, or WebP image (automatically resized to 512×512 max).</p>' +
            '</div>' +
            '<div class="reg__body">' +
            '  <div class="prof-modal-preview-wrap"><div class="prof-avatar-circle prof-avatar-circle--lg" id="prof-modal-preview">' +
            (currentAvatarUrl ? '<img src="' + esc(currentAvatarUrl) + '" alt="Preview" class="prof-avatar-img" />' : esc(String((user && user.name) || 'A').charAt(0).toUpperCase())) +
            '  </div></div>' +
            '  <input type="file" id="prof-avatar-file" accept="image/jpeg,image/png,image/webp" class="prof-file-input" />' +
            '  <p class="prof-share-status" id="prof-avatar-msg"></p>' +
            '</div>' +
            '<div class="reg__foot">' +
            '  <button type="button" class="btn btn--ghost" id="prof-avatar-cancel">Close</button>' +
            (currentAvatarUrl ? '<button type="button" class="btn btn--mini dsa-notes-del" id="prof-avatar-remove">Remove Picture</button>' : '') +
            '  <button type="button" class="btn btn--primary" id="prof-avatar-save" disabled>Save Picture</button>' +
            '</div>';

          const overlay = document.createElement('div');
          overlay.className = 'modal-root';
          overlay.style.display = 'grid';
          overlay.style.placeItems = 'center';
          const box = document.createElement('div');
          box.className = 'modal';
          box.appendChild(modal);
          overlay.appendChild(box);
          document.body.appendChild(overlay);

          let preparedBlob = null;
          const fileInp = modal.querySelector('#prof-avatar-file');
          const msgEl = modal.querySelector('#prof-avatar-msg');
          const saveBtn = modal.querySelector('#prof-avatar-save');
          const prevEl = modal.querySelector('#prof-modal-preview');

          function closeAvatarModal() {
            overlay.remove();
          }

          modal.querySelector('#prof-avatar-cancel').addEventListener('click', closeAvatarModal);
          fileInp.addEventListener('change', function () {
            const f = fileInp.files && fileInp.files[0];
            if (!f) return;
            if (['image/jpeg', 'image/png', 'image/webp'].indexOf(f.type) < 0) {
              msgEl.textContent = 'Invalid file type. Please choose a JPG, PNG, or WebP image.';
              saveBtn.disabled = true;
              return;
            }
            if (f.size > 8 * 1024 * 1024) {
              msgEl.textContent = 'Image is too large (max 8 MB before compression).';
              saveBtn.disabled = true;
              return;
            }
            msgEl.textContent = 'Processing & compressing image…';
            const reader = new FileReader();
            reader.onload = function (ev) {
              const img = new Image();
              img.onload = function () {
                const maxSide = 512;
                const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
                const w = Math.max(1, Math.round(img.width * ratio));
                const h = Math.max(1, Math.round(img.height * ratio));
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                canvas.toBlob(function (blob) {
                  if (!blob) {
                    msgEl.textContent = 'Could not process image.';
                    return;
                  }
                  preparedBlob = blob;
                  const objUrl = URL.createObjectURL(blob);
                  prevEl.innerHTML = '<img src="' + objUrl + '" alt="Preview" class="prof-avatar-img" />';
                  msgEl.textContent = 'Ready to save (' + Math.round(blob.size / 1024) + ' KB, ' + w + '×' + h + ').';
                  saveBtn.disabled = false;
                }, 'image/webp', 0.86);
              };
              img.onerror = function () { msgEl.textContent = 'Corrupted or unreadable image file.'; };
              img.src = ev.target.result;
            };
            reader.readAsDataURL(f);
          });

          saveBtn.addEventListener('click', async function () {
            if (!preparedBlob || !Cloud || !Cloud.uploadAvatar) return;
            saveBtn.disabled = true;
            saveBtn.textContent = 'Uploading…';
            msgEl.textContent = 'Uploading to Focusly Storage…';
            const res = await Cloud.uploadAvatar(preparedBlob, user && user.avatarPath);
            if (!res.ok) {
              msgEl.textContent = 'Upload failed: ' + (res.reason || 'Unknown error');
              saveBtn.disabled = false;
              saveBtn.textContent = 'Save Picture';
              return;
            }
            if (window.FocuslyStore && FocuslyStore.update) {
              FocuslyStore.update(function (s) {
                if (s.user) {
                  s.user.avatarUrl = res.avatarUrl;
                  s.user.photoDataUrl = res.avatarUrl;
                  s.user.avatarPath = res.avatarPath;
                }
              });
            }
            const topAv = document.getElementById('topbar-avatar');
            if (topAv) topAv.innerHTML = '<img src="' + esc(res.avatarUrl) + '" alt="" />';
            closeAvatarModal();
            Profile.render(container, FocuslyStore.getState().user);
          });

          const rmBtn = modal.querySelector('#prof-avatar-remove');
          if (rmBtn) {
            rmBtn.addEventListener('click', async function () {
              rmBtn.disabled = true;
              rmBtn.textContent = 'Removing…';
              await Cloud.removeAvatar(user && user.avatarPath);
              if (window.FocuslyStore && FocuslyStore.update) {
                FocuslyStore.update(function (s) {
                  if (s.user) {
                    s.user.avatarUrl = '';
                    s.user.photoDataUrl = '';
                    s.user.avatarPath = '';
                  }
                });
              }
              const topAv = document.getElementById('topbar-avatar');
              if (topAv) topAv.textContent = String((user && user.name) || 'A').charAt(0).toUpperCase();
              closeAvatarModal();
              Profile.render(container, FocuslyStore.getState().user);
            });
          }
        });
      }

      function bindShareControls() {
        const toggleEl = container.querySelector('#prof-share-toggle');
        const slugEl = container.querySelector('#prof-share-slug');
        const bioEl = container.querySelector('#prof-share-bio');
        const visAv = container.querySelector('#prof-vis-avatar');
        const visCo = container.querySelector('#prof-vis-courses');
        const visBa = container.querySelector('#prof-vis-badges');
        const saveBtn = container.querySelector('#prof-share-save');
        const copyBtn = container.querySelector('#prof-share-copy');
        const nativeBtn = container.querySelector('#prof-share-native');
        const prevBtn = container.querySelector('#prof-share-preview');
        const stEl = container.querySelector('#prof-share-status');
        if (!saveBtn) return;

        async function persistShare() {
          shareState.isPublic = toggleEl.checked;
          shareState.publicSlug = (slugEl.value || '').trim().toLowerCase();
          shareState.bio = (bioEl.value || '').trim();
          shareState.showAvatar = visAv.checked;
          shareState.showCourses = visCo.checked;
          shareState.showBadges = visBa.checked;

          saveBtn.disabled = true;
          saveBtn.textContent = 'Saving…';
          const snapshot = {
            courses: coursesForBadges.map(function (c) {
              return { courseId: c.courseId, courseName: c.courseName, completedModules: c.completedModules, totalModules: c.totalModules, pct: c.pct };
            }),
            badges: badgeEval.earnedList
          };
          const res = await Cloud.savePublicProfileSettings({
            isPublic: shareState.isPublic,
            publicSlug: shareState.publicSlug,
            bio: shareState.bio,
            showAvatar: shareState.showAvatar,
            showCourses: shareState.showCourses,
            showBadges: shareState.showBadges,
            snapshot: snapshot
          });
          saveBtn.disabled = false;
          saveBtn.textContent = 'Save Sharing Settings';

          if (!res.ok) {
            stEl.textContent = 'Error: ' + res.reason;
            return;
          }
          shareState.publicSlug = res.publicSlug;
          if (window.FocuslyStore && FocuslyStore.update) {
            FocuslyStore.update(function (s) {
              if (s.user) {
                s.user.isPublic = shareState.isPublic;
                s.user.publicSlug = shareState.publicSlug;
                s.user.bio = shareState.bio;
                s.user.showAvatarPublic = shareState.showAvatar;
                s.user.showCoursesPublic = shareState.showCourses;
                s.user.showBadgesPublic = shareState.showBadges;
              }
            });
          }
          const url = window.location.origin + '/u/' + shareState.publicSlug;
          copyBtn.disabled = !shareState.isPublic;
          if (nativeBtn) nativeBtn.disabled = !shareState.isPublic;
          stEl.textContent = shareState.isPublic ? ('Saved! Public profile live at: ' + url) : 'Saved! Public profile is currently Private.';
        }

        saveBtn.addEventListener('click', persistShare);
        copyBtn.addEventListener('click', function () {
          const url = window.location.origin + '/u/' + shareState.publicSlug;
          if (navigator.clipboard) {
            navigator.clipboard.writeText(url).then(function () {
              stEl.textContent = 'Copied link: ' + url;
            }).catch(function () {});
          }
        });
        if (nativeBtn) {
          nativeBtn.addEventListener('click', function () {
            const url = window.location.origin + '/u/' + shareState.publicSlug;
            navigator.share({ title: ((user && user.name) || 'Focusly') + ' — Focusly Profile', url: url }).catch(function () {});
          });
        }
        prevBtn.addEventListener('click', function () {
          navTo('/u/' + shareState.publicSlug);
        });
      }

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
          achievementsHtml +
          buildShareHtml() +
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
        bindAvatarEditor();
        bindShareControls();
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

  Profile.renderPublic = async function (container, slug) {
    container.innerHTML = '<section class="dsa-shell"><p class="dsa-loading">Loading Public Profile…</p></section>';
    try {
      const Cloud = window.FocuslyCloud;
      if (!Cloud || !Cloud.fetchPublicProfile) throw new Error('Public profile service unavailable.');
      const res = await Cloud.fetchPublicProfile(slug);
      if (!res.ok || !res.profile) {
        container.innerHTML =
          '<section class="dsa-shell fl-public-shell">' +
          '  <div class="prof-card fl-public-private">' +
          '    <span class="dsa-eyebrow">FOCUSLY · PUBLIC PROFILE</span>' +
          '    <h1 class="prof-name">Profile Private or Unavailable</h1>' +
          '    <p class="prof-email">This Focusly profile is either set to private by its owner or does not exist.</p>' +
          '    <div style="margin-top:16px"><button type="button" class="btn btn--primary" id="pub-go-home">Open Focusly →</button></div>' +
          '  </div>' +
          '</section>';
        container.querySelector('#pub-go-home').addEventListener('click', function () { window.location.href = '/'; });
        return;
      }

      const p = res.profile;
      const courses = Array.isArray(p.courses) ? p.courses : [];
      const badges = Array.isArray(p.badges) ? p.badges : [];
      const initial = esc(String(p.display_name || 'A').charAt(0).toUpperCase());

      container.innerHTML =
        '<section class="dsa-shell fl-public-shell" aria-label="Public Focusly Profile">' +
        '  <header class="fl-public-topbar">' +
        '    <span class="brand-wordmark">Focusly</span>' +
        '    <button type="button" class="btn btn--mini btn--primary" id="pub-join">Start Your Journey →</button>' +
        '  </header>' +
        '  <section class="prof-card fl-public-hero">' +
        '    <div class="prof-avatar-circle prof-avatar-circle--lg">' +
        (p.avatar_url ? '<img src="' + esc(p.avatar_url) + '" alt="' + esc(p.display_name) + '" class="prof-avatar-img" />' : initial) +
        '    </div>' +
        '    <div>' +
        '      <span class="dsa-eyebrow">VERIFIED FOCUSLY LEARNER</span>' +
        '      <h1 class="prof-name">' + esc(p.display_name) + '</h1>' +
        (p.bio ? '<p class="fl-public-bio">' + esc(p.bio) + '</p>' : '') +
        '      <p class="prof-email">Member since ' + (p.member_since ? esc(new Date(p.member_since).toLocaleDateString()) : '—') + '</p>' +
        '    </div>' +
        '  </section>' +
        (courses.length
          ? '<section class="prof-card" style="margin-top:16px"><span class="dsa-eyebrow">COURSE PROGRESS</span><div class="prof-mod-list" style="margin-top:10px">' +
            courses.map(function (c) {
              return '<div class="prof-mod-row"><div class="prof-mod-top"><strong>' + esc(c.courseName) + '</strong><span class="prof-mod-nums">' + esc(c.completedModules) + ' / ' + esc(c.totalModules) + ' modules (' + esc(c.pct) + '%)</span></div>' +
                '<div class="prof-bar"><span style="width:' + esc(c.pct) + '%;background:#2563EB"></span></div></div>';
            }).join('') + '</div></section>'
          : '') +
        (badges.length && window.FocuslyBadges
          ? '<section class="prof-card" style="margin-top:16px"><span class="dsa-eyebrow">EARNED ACHIEVEMENT BADGES</span><div class="fl-badge-grid" style="margin-top:12px">' +
            badges.map(FocuslyBadges.renderBadgeCard).join('') + '</div></section>'
          : '') +
        '</section>';

      container.querySelector('#pub-join').addEventListener('click', function () { window.location.href = '/'; });
    } catch (err) {
      container.innerHTML = '<section class="dsa-shell"><p class="dsa-error">' + esc(err.message) + '</p></section>';
    }
  };

  window.FocuslyProfile = Profile;
}());
