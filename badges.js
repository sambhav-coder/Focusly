/* ============================================================================
   FOCUSLY · badges.js
   Course-Independent Achievement Badge Calculation & Metallic Emblem Renderer
   Tiers:
     - Bronze  >= 25% of eligible modules completed
     - Silver  >= 50% of eligible modules completed
     - Gold    >= 75% of eligible modules completed
     - Diamond == 100% of eligible modules completed
   ========================================================================== */
(function () {
  'use strict';

  const Badges = {};

  const TIERS = [
    { id: 'bronze', label: 'Bronze', threshold: 25, primary: '#CD7F32', secondary: '#7C3F10', glow: 'rgba(205, 127, 50, 0.35)' },
    { id: 'silver', label: 'Silver', threshold: 50, primary: '#E2E8F0', secondary: '#64748B', glow: 'rgba(226, 232, 240, 0.32)' },
    { id: 'gold', label: 'Gold', threshold: 75, primary: '#FBBF24', secondary: '#B45309', glow: 'rgba(251, 191, 36, 0.38)' },
    { id: 'diamond', label: 'Diamond', threshold: 100, primary: '#38BDF8', secondary: '#2563EB', glow: 'rgba(56, 189, 248, 0.42)' }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /**
   * Pure badge calculator: never awards early due to rounding (uses Math.floor).
   * Preserves existing awarded_at timestamps & prevents duplicate course+tier keys.
   * @param {Array<{courseId:string, courseName:string, completedModules:number, totalModules:number}>} courses
   * @param {Array} existingBadges
   */
  function evaluateCourses(courses, existingBadges) {
    const existingMap = {};
    (existingBadges || []).forEach(function (b) {
      if (b && b.course_id && b.tier) {
        existingMap[b.course_id + ':' + b.tier] = b;
      }
    });

    const earnedMap = Object.assign({}, existingMap);
    const newlyEarned = [];
    const progressByCourse = [];
    const nowIso = new Date().toISOString();

    (courses || []).forEach(function (c) {
      const total = Number(c.totalModules) || 0;
      const done = Math.max(0, Math.min(total, Number(c.completedModules) || 0));
      if (total <= 0) {
        progressByCourse.push({
          courseId: c.courseId,
          courseName: c.courseName,
          completedModules: 0,
          totalModules: 0,
          pct: 0,
          nextTier: TIERS[0]
        });
        return;
      }

      // Floor percentage prevents premature badge awards due to rounding
      const exactPct = Math.floor((done / total) * 100);
      let nextTier = null;

      TIERS.forEach(function (t) {
        const key = c.courseId + ':' + t.id;
        if (exactPct >= t.threshold) {
          if (!earnedMap[key]) {
            const record = {
              course_id: c.courseId,
              course_name: c.courseName,
              tier: t.id,
              completion_pct: exactPct,
              modules_completed: done,
              total_modules: total,
              awarded_at: nowIso
            };
            earnedMap[key] = record;
            newlyEarned.push(record);
          }
        } else if (!nextTier) {
          nextTier = t;
        }
      });

      progressByCourse.push({
        courseId: c.courseId,
        courseName: c.courseName,
        completedModules: done,
        totalModules: total,
        pct: exactPct,
        nextTier: nextTier
      });
    });

    const earnedList = Object.keys(earnedMap).map(function (k) { return earnedMap[k]; })
      .sort(function (a, b) { return String(b.awarded_at || '').localeCompare(String(a.awarded_at || '')); });

    return { earnedList, newlyEarned, progressByCourse };
  }

  function renderEmblemSvg(tierId) {
    const t = TIERS.find(function (x) { return x.id === tierId; }) || TIERS[0];
    const gradId = 'fl-grad-' + t.id;
    return '' +
      '<svg viewBox="0 0 64 64" class="fl-badge-svg" aria-hidden="true">' +
      '  <defs><linearGradient id="' + gradId + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '    <stop offset="0%" stop-color="' + t.primary + '" />' +
      '    <stop offset="100%" stop-color="' + t.secondary + '" />' +
      '  </linearGradient></defs>' +
      '  <path d="M32 6L52 14V31C52 44 43 53 32 58C21 53 12 44 12 31V14L32 6Z" fill="url(#' + gradId + ')" stroke="#F8FAFC" stroke-opacity="0.45" stroke-width="2" />' +
      '  <path d="M32 14L44 19V30C44 39 38 45 32 49C26 45 20 39 20 30V19L32 14Z" fill="#0B0F14" fill-opacity="0.42" />' +
      '  <path d="M25 31L30 36L40 25" fill="none" stroke="#F8FAFC" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />' +
      '</svg>';
  }

  function renderBadgeCard(b) {
    const t = TIERS.find(function (x) { return x.id === b.tier; }) || TIERS[0];
    const dateTxt = b.awarded_at ? new Date(b.awarded_at).toLocaleDateString() : 'Earned';
    return '' +
      '<article class="fl-badge-card fl-badge--' + esc(t.id) + '" style="--badge-glow:' + t.glow + '">' +
      '  <div class="fl-badge-emblem">' + renderEmblemSvg(t.id) + '</div>' +
      '  <div class="fl-badge-info">' +
      '    <span class="fl-badge-tier">' + esc(t.label.toUpperCase()) + ' BADGE</span>' +
      '    <strong class="fl-badge-course">' + esc(b.course_name) + '</strong>' +
      '    <span class="fl-badge-meta">' + esc(b.completion_pct) + '% (' + esc(b.modules_completed) + '/' + esc(b.total_modules) + ' modules) · ' + esc(dateTxt) + '</span>' +
      '  </div>' +
      '</article>';
  }

  function renderAchievementsSection(evalResult) {
    const earned = evalResult.earnedList || [];
    const prog = evalResult.progressByCourse || [];

    const earnedHtml = earned.length
      ? '<div class="fl-badge-grid">' + earned.map(renderBadgeCard).join('') + '</div>'
      : '<p class="prof-empty-note">No badges earned yet. Complete at least 25% of eligible modules in any course to unlock your Bronze badge.</p>';

    const upcomingHtml = prog.length
      ? '<div class="fl-badge-upcoming">' + prog.map(function (p) {
          const targetTxt = p.nextTier
            ? ('Next: <b>' + esc(p.nextTier.label) + '</b> at ' + p.nextTier.threshold + '% (' + p.pct + '% / ' + p.nextTier.threshold + '%)')
            : 'All 4 tiers unlocked (Diamond 100%) ✓';
          const barPct = p.nextTier ? Math.min(100, Math.round((p.pct / p.nextTier.threshold) * 100)) : 100;
          return '<div class="fl-upcoming-row">' +
            '  <div class="fl-upcoming-top"><span><b>' + esc(p.courseName) + '</b> — ' + p.completedModules + ' of ' + p.totalModules + ' modules completed</span><span>' + targetTxt + '</span></div>' +
            '  <div class="prof-bar"><span style="width:' + barPct + '%;background:#2563EB"></span></div>' +
            '</div>';
        }).join('') + '</div>'
      : '';

    return '' +
      '<section class="prof-card prof-achievements-card" style="grid-column:span 12">' +
      '  <span class="dsa-eyebrow">COURSE-WIDE ACHIEVEMENT BADGES</span>' +
      earnedHtml +
      upcomingHtml +
      '</section>';
  }

  Badges.TIERS = TIERS;
  Badges.evaluateCourses = evaluateCourses;
  Badges.renderBadgeCard = renderBadgeCard;
  Badges.renderAchievementsSection = renderAchievementsSection;
  window.FocuslyBadges = Badges;
}());
