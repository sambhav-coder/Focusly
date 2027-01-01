/* ============================================================================
   FOCUSLY · badges.js
   Course-Independent Achievement Badge Calculation & 4-Tier Metallic Showcase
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
    {
      id: 'bronze',
      label: 'Bronze Badge',
      shortLabel: 'Bronze',
      threshold: 25,
      desc: 'Foundation milestone — 25% of eligible modules completed.',
      stops: ['#F59E0B', '#CD7F32', '#7C3F10'],
      rim: '#FDBA74',
      glow: 'rgba(205, 127, 50, 0.36)'
    },
    {
      id: 'silver',
      label: 'Silver Badge',
      shortLabel: 'Silver',
      threshold: 50,
      desc: 'Halfway mastery — 50% of eligible modules completed.',
      stops: ['#F8FAFC', '#CBD5E1', '#475569'],
      rim: '#E2E8F0',
      glow: 'rgba(226, 232, 240, 0.34)'
    },
    {
      id: 'gold',
      label: 'Gold Badge',
      shortLabel: 'Gold',
      threshold: 75,
      desc: 'Advanced mastery — 75% of eligible modules completed.',
      stops: ['#FEF08A', '#F59E0B', '#92400E'],
      rim: '#FDE047',
      glow: 'rgba(251, 191, 36, 0.42)'
    },
    {
      id: 'diamond',
      label: 'Diamond Badge',
      shortLabel: 'Diamond',
      threshold: 100,
      desc: 'Summit completion — 100% of eligible modules completed.',
      stops: ['#E0F2FE', '#38BDF8', '#2563EB'],
      rim: '#7DD3FC',
      glow: 'rgba(56, 189, 248, 0.46)'
    }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /**
   * Pure badge calculator: never awards early due to rounding (uses Math.floor).
   * Preserves existing awarded_at timestamps & prevents duplicate course+tier keys.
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

    return { earnedList, newlyEarned, progressByCourse, earnedMap };
  }

  function renderEmblemSvg(tierId, uid) {
    const t = TIERS.find(function (x) { return x.id === tierId; }) || TIERS[0];
    const gradId = 'fl-grad-' + t.id + '-' + (uid || '0');
    const centerMotif = t.id === 'diamond'
      ? '<polygon points="32,17 44,28 32,46 20,28" fill="#F8FAFC" fill-opacity="0.28" stroke="#F8FAFC" stroke-width="1.8" /><polygon points="32,17 38,28 32,46 26,28" fill="#F8FAFC" fill-opacity="0.22" />'
      : (t.id === 'gold'
        ? '<polygon points="32,19 35.5,27 44,27.5 37.5,33 39.5,41.5 32,37 24.5,41.5 26.5,33 20,27.5 28.5,27" fill="#FEF08A" stroke="#F8FAFC" stroke-width="1.4" />'
        : (t.id === 'silver'
          ? '<circle cx="32" cy="31" r="10" fill="none" stroke="#F8FAFC" stroke-width="2" /><path d="M27 31.5L30.5 35L37.5 27.5" fill="none" stroke="#F8FAFC" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />'
          : '<circle cx="32" cy="31" r="9.5" fill="#0B0F14" fill-opacity="0.35" stroke="' + t.rim + '" stroke-width="1.8" /><path d="M27.5 31.5L30.8 34.8L37 28" fill="none" stroke="#F8FAFC" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />'));

    return '' +
      '<svg viewBox="0 0 64 64" class="fl-badge-svg" aria-hidden="true">' +
      '  <defs><linearGradient id="' + gradId + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '    <stop offset="0%" stop-color="' + t.stops[0] + '" />' +
      '    <stop offset="50%" stop-color="' + t.stops[1] + '" />' +
      '    <stop offset="100%" stop-color="' + t.stops[2] + '" />' +
      '  </linearGradient></defs>' +
      '  <path d="M32 5L54 14V31C54 45 44 54.5 32 59C20 54.5 10 45 10 31V14L32 5Z" fill="url(#' + gradId + ')" stroke="' + t.rim + '" stroke-width="2" />' +
      '  <path d="M32 11L48 17.5V30.5C48 41 40.5 48.5 32 52.5C23.5 48.5 16 41 16 30.5V17.5L32 11Z" fill="#0B0F14" fill-opacity="0.32" stroke="#F8FAFC" stroke-opacity="0.24" stroke-width="1.2" />' +
      centerMotif +
      '</svg>';
  }

  function renderBadgeCard(b) {
    const t = TIERS.find(function (x) { return x.id === b.tier; }) || TIERS[0];
    const dateTxt = b.awarded_at ? new Date(b.awarded_at).toLocaleDateString() : 'Earned';
    return '' +
      '<article class="fl-badge-card fl-badge--' + esc(t.id) + ' is-earned" style="--badge-glow:' + t.glow + '">' +
      '  <div class="fl-badge-emblem">' + renderEmblemSvg(t.id, (b.course_id || 'pub') + '-' + t.id) + '</div>' +
      '  <div class="fl-badge-info">' +
      '    <div class="fl-badge-head-row"><span class="fl-badge-tier">' + esc(t.label.toUpperCase()) + '</span><span class="fl-badge-pill is-earned">Earned ✓</span></div>' +
      '    <strong class="fl-badge-course">' + esc(b.course_name) + '</strong>' +
      '    <span class="fl-badge-meta">' + esc(b.completion_pct) + '% (' + esc(b.modules_completed) + '/' + esc(b.total_modules) + ' modules) · ' + esc(dateTxt) + '</span>' +
      '  </div>' +
      '</article>';
  }

  function renderShowcaseCard(courseProg, tier, earnedRecord) {
    const isEarned = Boolean(earnedRecord);
    const pctNow = courseProg.pct || 0;
    const relBar = Math.min(100, Math.round((pctNow / tier.threshold) * 100));
    const dateTxt = earnedRecord && earnedRecord.awarded_at ? new Date(earnedRecord.awarded_at).toLocaleDateString() : '';

    return '' +
      '<article class="fl-badge-card fl-badge--' + esc(tier.id) + (isEarned ? ' is-earned' : ' is-locked') + '" style="--badge-glow:' + tier.glow + '">' +
      '  <div class="fl-badge-emblem">' +
      renderEmblemSvg(tier.id, courseProg.courseId + '-' + tier.id) +
      (!isEarned ? '<span class="fl-badge-lock-dot" title="Locked" aria-label="Locked">🔒</span>' : '') +
      '  </div>' +
      '  <div class="fl-badge-info">' +
      '    <div class="fl-badge-head-row">' +
      '      <span class="fl-badge-tier">' + esc(tier.label.toUpperCase()) + '</span>' +
      '      <span class="fl-badge-pill ' + (isEarned ? 'is-earned' : 'is-locked') + '">' + (isEarned ? 'Earned ✓' : 'Locked') + '</span>' +
      '    </div>' +
      '    <p class="fl-badge-desc">' + esc(tier.desc) + '</p>' +
      (isEarned
        ? '<span class="fl-badge-meta">' + esc(courseProg.courseName) + ' · ' + esc(earnedRecord.modules_completed) + '/' + esc(earnedRecord.total_modules) + ' modules · ' + esc(dateTxt) + '</span>'
        : '<span class="fl-badge-meta">Requires ' + tier.threshold + '% · Progress: ' + courseProg.completedModules + '/' + courseProg.totalModules + ' modules (' + pctNow + '% / ' + tier.threshold + '%)</span>' +
          '<div class="prof-bar fl-badge-prog"><span style="width:' + relBar + '%;background:' + tier.stops[1] + '"></span></div>') +
      '  </div>' +
      '</article>';
  }

  function renderAchievementsSection(evalResult) {
    const prog = evalResult.progressByCourse || [];
    const earnedMap = evalResult.earnedMap || {};

    const courseBlocks = prog.map(function (cp) {
      const cardsHtml = TIERS.map(function (t) {
        return renderShowcaseCard(cp, t, earnedMap[cp.courseId + ':' + t.id] || null);
      }).join('');

      return '' +
        '<div class="fl-ach-course-block">' +
        '  <div class="fl-ach-course-head">' +
        '    <h3>' + esc(cp.courseName) + '</h3>' +
        '    <span>' + cp.completedModules + ' of ' + cp.totalModules + ' modules completed (' + cp.pct + '%)</span>' +
        '  </div>' +
        '  <div class="fl-badge-showcase-grid">' + cardsHtml + '</div>' +
        '</div>';
    }).join('');

    return '' +
      '<section class="prof-card prof-achievements-card" style="grid-column:span 12">' +
      '  <div class="fl-ach-header">' +
      '    <div><span class="dsa-eyebrow">YOUR ACHIEVEMENTS</span><h2 class="prof-share-title">Course Badge Showcase</h2></div>' +
      '    <span class="fl-ach-sub">Bronze (25%) · Silver (50%) · Gold (75%) · Diamond (100%)</span>' +
      '  </div>' +
      (courseBlocks || '<p class="prof-empty-note">Select a learning track to view your achievement badges.</p>') +
      '</section>';
  }

  Badges.TIERS = TIERS;
  Badges.evaluateCourses = evaluateCourses;
  Badges.renderBadgeCard = renderBadgeCard;
  Badges.renderAchievementsSection = renderAchievementsSection;
  window.FocuslyBadges = Badges;
}());
