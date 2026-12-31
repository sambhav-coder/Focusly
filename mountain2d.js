/* ============================================================================
   FOCUSLY · mountain2d.js
   Immersive 2D Mountain World + Local-Time Dynamic Sky + Challenges UI.
   2D SVG/CSS only (no Three.js, no WebGL).
   ========================================================================== */
(function () {
  'use strict';

  const M2D = {};
  let skyTimer = null;
  let activeContainer = null;

  /**
   * Determine sky state from the user's browser local time (no hardcoded timezone).
   * - morning:   05:00 - 11:59 (Blue sky, daylight, soft clouds)
   * - afternoon: 12:00 - 17:59 (Warm sky tones, golden sunlight)
   * - night:     18:00 - 04:59 (Midnight sky, stars, moon)
   */
  function getSkyPeriod(date) {
    const h = (date || new Date()).getHours();
    if (h >= 5 && h < 12) return 'morning';
    if (h >= 12 && h < 18) return 'afternoon';
    return 'night';
  }

  function skyLabel(period) {
    if (period === 'morning') return 'Morning · Daylight';
    if (period === 'afternoon') return 'Afternoon · Golden Hour';
    return 'Night · Starlit Sky';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function buildStarsSvg() {
    const stars = [
      [8, 12, 1.8], [16, 26, 1.2], [23, 9, 2.1], [31, 19, 1.4], [38, 8, 1.6],
      [45, 24, 1.1], [52, 14, 2.0], [60, 7, 1.3], [67, 22, 1.7], [74, 11, 1.5],
      [81, 18, 2.2], [88, 9, 1.2], [93, 27, 1.8], [12, 38, 1.3], [27, 34, 1.5],
      [41, 31, 1.1], [57, 29, 1.6], [71, 35, 1.2], [85, 32, 1.4]
    ];
    return stars.map(function (st, idx) {
      return '<circle class="m2d-star" cx="' + (st[0] * 14.4) + '" cy="' + (st[1] * 8) +
        '" r="' + st[2] + '" style="animation-delay:' + ((idx % 7) * 0.45).toFixed(2) + 's" />';
    }).join('');
  }

  function buildSceneSvg() {
    return '' +
      '<svg class="m2d-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '  <defs>' +
      '    <linearGradient id="m2d-far-grad" x1="0" y1="0" x2="0" y2="1">' +
      '      <stop offset="0%" stop-color="#5c3a25" stop-opacity="0.72" />' +
      '      <stop offset="100%" stop-color="#2c190e" stop-opacity="0.92" />' +
      '    </linearGradient>' +
      '    <linearGradient id="m2d-main-left" x1="0.1" y1="0" x2="0.8" y2="1">' +
      '      <stop offset="0%" stop-color="#9b653f" />' +
      '      <stop offset="45%" stop-color="#754729" />' +
      '      <stop offset="100%" stop-color="#482916" />' +
      '    </linearGradient>' +
      '    <linearGradient id="m2d-main-right" x1="0" y1="0" x2="1" y2="1">' +
      '      <stop offset="0%" stop-color="#613920" />' +
      '      <stop offset="55%" stop-color="#472816" />' +
      '      <stop offset="100%" stop-color="#2b170c" />' +
      '    </linearGradient>' +
      '    <linearGradient id="m2d-ridge-highlight" x1="0" y1="0" x2="0" y2="1">' +
      '      <stop offset="0%" stop-color="#b87b4e" />' +
      '      <stop offset="100%" stop-color="#7d4c2c" />' +
      '    </linearGradient>' +
      '    <linearGradient id="m2d-trophy-gold" x1="0" y1="0" x2="1" y2="1">' +
      '      <stop offset="0%" stop-color="#fde68a" />' +
      '      <stop offset="48%" stop-color="#f59e0b" />' +
      '      <stop offset="100%" stop-color="#b45309" />' +
      '    </linearGradient>' +
      '    <radialGradient id="m2d-sun-glow" cx="50%" cy="50%" r="50%">' +
      '      <stop offset="0%" stop-color="#fff7d6" stop-opacity="1" />' +
      '      <stop offset="45%" stop-color="#fde047" stop-opacity="0.65" />' +
      '      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />' +
      '    </radialGradient>' +
      '    <radialGradient id="m2d-moon-glow" cx="50%" cy="50%" r="50%">' +
      '      <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.95" />' +
      '      <stop offset="50%" stop-color="#cbd5e1" stop-opacity="0.35" />' +
      '      <stop offset="100%" stop-color="#94a3b8" stop-opacity="0" />' +
      '    </radialGradient>' +
      '    <radialGradient id="m2d-trophy-aura" cx="50%" cy="50%" r="50%">' +
      '      <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.55" />' +
      '      <stop offset="100%" stop-color="#fbbf24" stop-opacity="0" />' +
      '    </radialGradient>' +
      '  </defs>' +

      '  <!-- Night Stars -->' +
      '  <g class="m2d-stars">' + buildStarsSvg() + '</g>' +

      '  <!-- Sun (Morning / Afternoon) -->' +
      '  <g class="m2d-sun">' +
      '    <circle cx="1160" cy="170" r="110" fill="url(#m2d-sun-glow)" />' +
      '    <circle cx="1160" cy="170" r="42" fill="#fef08a" />' +
      '  </g>' +

      '  <!-- Moon (Night) -->' +
      '  <g class="m2d-moon">' +
      '    <circle cx="1180" cy="155" r="95" fill="url(#m2d-moon-glow)" />' +
      '    <circle cx="1180" cy="155" r="34" fill="#f1f5f9" />' +
      '    <circle cx="1194" cy="146" r="28" fill="#0f172a" class="m2d-moon-cutout" />' +
      '  </g>' +

      '  <!-- Soft Clouds -->' +
      '  <g class="m2d-clouds">' +
      '    <g class="m2d-cloud m2d-cloud--1" transform="translate(140 130)">' +
      '      <ellipse cx="70" cy="34" rx="58" ry="20" />' +
      '      <circle cx="48" cy="24" r="22" />' +
      '      <circle cx="82" cy="20" r="26" />' +
      '    </g>' +
      '    <g class="m2d-cloud m2d-cloud--2" transform="translate(520 92)">' +
      '      <ellipse cx="64" cy="28" rx="52" ry="17" />' +
      '      <circle cx="46" cy="20" r="19" />' +
      '      <circle cx="76" cy="17" r="22" />' +
      '    </g>' +
      '    <g class="m2d-cloud m2d-cloud--3" transform="translate(960 220)">' +
      '      <ellipse cx="54" cy="24" rx="44" ry="15" />' +
      '      <circle cx="40" cy="17" r="17" />' +
      '      <circle cx="66" cy="15" r="19" />' +
      '    </g>' +
      '  </g>' +

      '  <!-- Distant Brown Foothills -->' +
      '  <path class="m2d-foothills" d="M-40 900 L-40 670 L180 540 L370 630 L560 510 L760 620 L1030 560 L1270 640 L1480 550 L1480 900 Z" fill="url(#m2d-far-grad)" />' +

      '  <!-- Main Illustrated Brown Mountain (Summit around x=920, y=225) -->' +
      '  <g class="m2d-mountain">' +
      '    <!-- Sunlit / Left Main Slope -->' +
      '    <polygon points="220,900 470,690 610,565 735,435 845,305 920,225 935,900" fill="url(#m2d-main-left)" />' +
      '    <!-- Shaded / Right Main Slope -->' +
      '    <polygon points="920,225 1015,310 1125,455 1265,610 1440,775 1440,900 935,900" fill="url(#m2d-main-right)" />' +
      '    <!-- Craggy Rock Facets & Ridges for Depth -->' +
      '    <polygon points="920,225 845,305 885,375 948,340 970,275" fill="url(#m2d-ridge-highlight)" />' +
      '    <polygon points="735,435 610,565 705,590 790,515" fill="#8b5633" opacity="0.78" />' +
      '    <polygon points="470,690 220,900 480,900 570,745" fill="#5e371f" opacity="0.85" />' +
      '    <polygon points="948,340 885,375 935,510 1030,455 1015,310" fill="#53301c" opacity="0.85" />' +
      '    <polygon points="1030,455 935,510 1055,660 1190,560 1125,455" fill="#3b2112" opacity="0.88" />' +
      '    <polygon points="790,515 705,590 650,745 845,765 935,510" fill="#6a3f24" opacity="0.8" />' +
      '    <polygon points="570,745 480,900 935,900 845,765" fill="#4f2d19" opacity="0.9" />' +
      '    <polygon points="1055,660 935,900 1440,900 1265,610 1190,560" fill="#341c0f" opacity="0.92" />' +
      '    <!-- Subtle Rock Ledges -->' +
      '    <path d="M635 552 L715 538 L765 555" fill="none" stroke="#b57a4f" stroke-width="4" stroke-linecap="round" opacity="0.65" />' +
      '    <path d="M775 398 L845 385 L890 402" fill="none" stroke="#b57a4f" stroke-width="3.5" stroke-linecap="round" opacity="0.65" />' +
      '    <path d="M510 695 L595 676 L645 696" fill="none" stroke="#9e6740" stroke-width="4" stroke-linecap="round" opacity="0.55" />' +
      '    <!-- Summit Pedestal -->' +
      '    <polygon points="886,232 920,214 954,232 948,244 892,244" fill="#a86f46" />' +
      '  </g>' +

      '  <!-- Climbing Rope from Lower Slope to Summit -->' +
      '  <g class="m2d-rope-group">' +
      '    <!-- Rope Shadow -->' +
      '    <path d="M518 686 Q615 602 688 522 T805 382 T892 252 L916 232" fill="none" stroke="#24130a" stroke-width="7" stroke-linecap="round" opacity="0.45" />' +
      '    <!-- Main Braided Climbing Rope -->' +
      '    <path class="m2d-rope" d="M516 682 Q613 598 686 518 T803 378 T890 248 L914 228" fill="none" stroke="#fbbf24" stroke-width="4.5" stroke-linecap="round" />' +
      '    <path d="M516 682 Q613 598 686 518 T803 378 T890 248 L914 228" fill="none" stroke="#fef3c7" stroke-width="2" stroke-dasharray="8 8" stroke-linecap="round" />' +
      '    <!-- Piton Anchors -->' +
      '    <circle cx="516" cy="682" r="5.5" fill="#e2e8f0" stroke="#0f172a" stroke-width="2" />' +
      '    <circle cx="686" cy="518" r="5.5" fill="#e2e8f0" stroke="#0f172a" stroke-width="2" />' +
      '    <circle cx="803" cy="378" r="5.5" fill="#e2e8f0" stroke="#0f172a" stroke-width="2" />' +
      '    <circle cx="914" cy="228" r="6" fill="#e2e8f0" stroke="#0f172a" stroke-width="2" />' +
      '  </g>' +

      '  <!-- LEGO-Style Climbing Minifigure on the Mountain Slope (around x=684, y=506) -->' +
      '  <g class="m2d-lego" transform="translate(656, 444) rotate(-14 34 52)">' +
      '    <!-- Drop Shadow on Rock -->' +
      '    <ellipse cx="36" cy="103" rx="22" ry="7" fill="#1e0f07" opacity="0.42" />' +
      '    <!-- Back Arm reaching up to grip the rope -->' +
      '    <g class="m2d-lego-arm-up">' +
      '      <path d="M46 44 L62 20" stroke="#1d4ed8" stroke-width="10" stroke-linecap="round" />' +
      '      <!-- LEGO C-Claw Hand gripping rope -->' +
      '      <path d="M58 14 C65 11, 69 18, 63 23" fill="none" stroke="#facc15" stroke-width="4.5" stroke-linecap="round" />' +
      '    </g>' +
      '    <!-- Legs (Dark Slate Pants + Climbing Boots) -->' +
      '    <rect x="20" y="68" width="12" height="24" rx="3" fill="#1e293b" stroke="#0f172a" stroke-width="1.5" />' +
      '    <rect x="35" y="64" width="12" height="22" rx="3" fill="#334155" stroke="#0f172a" stroke-width="1.5" />' +
      '    <rect x="19" y="88" width="15" height="8" rx="2.5" fill="#0f172a" />' +
      '    <rect x="34" y="82" width="15" height="8" rx="2.5" fill="#0f172a" />' +
      '    <!-- Classic Trapezoid LEGO Torso (Focusly Electric Blue Jacket) -->' +
      '    <polygon points="20,40 48,40 52,69 16,69" rx="3" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.6" />' +
      '    <!-- Jacket Zipper & Focusly Emblem -->' +
      '    <line x1="34" y1="41" x2="34" y2="68" stroke="#93c5fd" stroke-width="1.6" />' +
      '    <circle cx="41" cy="52" r="3" fill="#f8fafc" />' +
      '    <!-- Front Arm holding rope -->' +
      '    <g class="m2d-lego-arm-front">' +
      '      <path d="M21 45 L10 62 L24 62" fill="none" stroke="#3b82f6" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />' +
      '      <path d="M22 58 C27 56, 30 62, 24 66" fill="none" stroke="#facc15" stroke-width="4.5" stroke-linecap="round" />' +
      '    </g>' +
      '    <!-- Neck & Cylindrical LEGO Yellow Head -->' +
      '    <rect x="29" y="34" width="10" height="7" fill="#eab308" />' +
      '    <rect x="28" y="8" width="12" height="5" rx="1.5" fill="#eab308" stroke="#ca8a04" stroke-width="1" />' +
      '    <rect x="21" y="12" width="26" height="23" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="1.5" />' +
      '    <!-- Climbing Helmet -->' +
      '    <path d="M19 19 C19 8, 49 8, 49 19 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4" />' +
      '    <rect x="22" y="16" width="24" height="3.5" rx="1.5" fill="#2563eb" />' +
      '    <!-- Determined LEGO Face -->' +
      '    <circle cx="29" cy="24" r="1.9" fill="#0f172a" />' +
      '    <circle cx="39" cy="24" r="1.9" fill="#0f172a" />' +
      '    <path d="M29 29 Q34 32.5 39 29" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" />' +
      '  </g>' +

      '  <!-- Summit Trophy (Perched at x=920, y=214) -->' +
      '  <g class="m2d-trophy" transform="translate(888, 136)">' +
      '    <circle cx="32" cy="36" r="46" fill="url(#m2d-trophy-aura)" class="m2d-trophy-glow" />' +
      '    <!-- Pedestal Base -->' +
      '    <rect x="18" y="68" width="28" height="8" rx="2" fill="#451a03" stroke="#f59e0b" stroke-width="1.2" />' +
      '    <rect x="23" y="62" width="18" height="6" rx="1.5" fill="#78350f" />' +
      '    <!-- Stem -->' +
      '    <rect x="28" y="48" width="8" height="14" rx="2" fill="url(#m2d-trophy-gold)" />' +
      '    <!-- Handles -->' +
      '    <path d="M18 19 C9 19, 9 35, 19 36" fill="none" stroke="#fbbf24" stroke-width="4" stroke-linecap="round" />' +
      '    <path d="M46 19 C55 19, 55 35, 45 36" fill="none" stroke="#fbbf24" stroke-width="4" stroke-linecap="round" />' +
      '    <!-- Cup -->' +
      '    <path d="M17 14 L47 14 L43 38 C42 45, 37 49, 32 49 C27 49, 22 45, 21 38 Z" fill="url(#m2d-trophy-gold)" stroke="#fef3c7" stroke-width="1.3" />' +
      '    <!-- Star Emblem on Trophy -->' +
      '    <polygon points="32,22 34.4,27.2 40,27.8 35.8,31.6 37,37 32,34.1 27,37 28.2,31.6 24,27.8 29.6,27.2" fill="#fffbeb" />' +
      '  </g>' +
      '</svg>';
  }

  function renderChallengesMarkup(goals, selectedTrack) {
    const hasDsa = goals.indexOf('dsa') >= 0;
    const hasFlutter = goals.indexOf('flutter') >= 0;

    const cards = [];
    if (hasDsa) {
      const isSelected = selectedTrack === 'dsa';
      cards.push(
        '<article class="m2d-challenge-card' + (isSelected ? ' is-selected' : '') + '" data-track="dsa">' +
        '  <div class="m2d-challenge-badge">JAVA TRACK</div>' +
        '  <h3>DSA Challenges</h3>' +
        '  <p>Data Structures &amp; Algorithms with Java — your saved primary challenge path.</p>' +
        '  <button type="button" class="btn btn--primary m2d-select-track" data-select-track="dsa">' +
        (isSelected ? 'Selected Track ✓' : 'Open DSA Challenges →') +
        '  </button>' +
        '</article>'
      );
    }
    if (hasFlutter) {
      const isSelected = selectedTrack === 'flutter';
      cards.push(
        '<article class="m2d-challenge-card' + (isSelected ? ' is-selected' : '') + '" data-track="flutter">' +
        '  <div class="m2d-challenge-badge">MOBILE TRACK</div>' +
        '  <h3>Flutter Challenges</h3>' +
        '  <p>Cross-platform Flutter App Development — your saved primary challenge path.</p>' +
        '  <button type="button" class="btn btn--primary m2d-select-track" data-select-track="flutter">' +
        (isSelected ? 'Selected Track ✓' : 'Open Flutter Challenges →') +
        '  </button>' +
        '</article>'
      );
    }

    const statusHtml = selectedTrack
      ? '<p class="m2d-challenge-note" role="status">' +
        (selectedTrack === 'dsa' ? 'DSA Challenges' : 'Flutter Challenges') +
        ' selected. Structured challenge modules will be added in the next step.</p>'
      : '';

    return '' +
      '<div class="m2d-challenges-backdrop" id="m2d-challenges-panel" hidden>' +
      '  <div class="m2d-challenges-modal" role="dialog" aria-modal="true" aria-labelledby="m2d-challenges-title">' +
      '    <div class="m2d-challenges-head">' +
      '      <div>' +
      '        <span class="m2d-eyebrow">SAVED LEARNING GOALS</span>' +
      '        <h2 id="m2d-challenges-title">CHALLENGES</h2>' +
      '      </div>' +
      '      <button type="button" class="m2d-close-btn" id="m2d-challenges-close" aria-label="Close Challenges">✕</button>' +
      '    </div>' +
      '    <div class="m2d-challenges-grid m2d-challenges-grid--' + cards.length + '">' +
      cards.join('') +
      '    </div>' +
      statusHtml +
      '  </div>' +
      '</div>';
  }

  M2D.mount = function (container, user) {
    M2D.unmount();
    activeContainer = container;

    const goals = (user && Array.isArray(user.goals) && user.goals.length) ? user.goals : ['dsa'];
    const name = (user && user.name) ? user.name : 'Aimer';
    const sky = getSkyPeriod();
    let selectedTrack = null;

    const section = document.createElement('section');
    section.className = 'm2d-world';
    section.setAttribute('data-sky', sky);
    section.setAttribute('aria-label', 'Focusly 2D Mountain World');

    section.innerHTML =
      '<div class="m2d-sky-layer" aria-hidden="true"></div>' +
      buildSceneSvg() +
      '<div class="m2d-hud">' +
      '  <div class="m2d-hud-card">' +
      '    <div class="m2d-hud-meta">' +
      '      <span class="m2d-sky-pill" id="m2d-sky-pill">' + esc(skyLabel(sky)) + '</span>' +
      '    </div>' +
      '    <h1 class="m2d-hud-title">Climb on, ' + esc(name.split(' ')[0]) + '.</h1>' +
      '    <p class="m2d-hud-tagline">Train Your Mind. Conquer Your Goals.</p>' +
      '    <div class="m2d-hud-actions">' +
      '      <button type="button" class="btn btn--primary m2d-challenges-cta" id="m2d-open-challenges">CHALLENGES</button>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      renderChallengesMarkup(goals, selectedTrack);

    container.innerHTML = '';
    container.appendChild(section);

    function openChallenges() {
      const panel = section.querySelector('#m2d-challenges-panel');
      if (panel) panel.hidden = false;
    }

    function closeChallenges() {
      const panel = section.querySelector('#m2d-challenges-panel');
      if (panel) panel.hidden = true;
    }

    const openBtn = section.querySelector('#m2d-open-challenges');
    if (openBtn) openBtn.addEventListener('click', openChallenges);

    section.addEventListener('click', function (e) {
      if (e.target.id === 'm2d-challenges-close' || e.target.id === 'm2d-challenges-panel') {
        closeChallenges();
        return;
      }
      const btn = e.target.closest('[data-select-track]');
      if (btn) {
        selectedTrack = btn.getAttribute('data-select-track');
        const oldPanel = section.querySelector('#m2d-challenges-panel');
        if (oldPanel) {
          const tmp = document.createElement('div');
          tmp.innerHTML = renderChallengesMarkup(goals, selectedTrack);
          const nextPanel = tmp.firstElementChild;
          nextPanel.hidden = false;
          oldPanel.replaceWith(nextPanel);
        }
      }
    });

    // Expose opener for topbar CHALLENGES button
    M2D.openChallenges = openChallenges;

    // Auto-update local-time sky every 60 seconds with smooth CSS transitions
    skyTimer = setInterval(function () {
      const nextSky = getSkyPeriod();
      if (section.getAttribute('data-sky') !== nextSky) {
        section.setAttribute('data-sky', nextSky);
        const pill = section.querySelector('#m2d-sky-pill');
        if (pill) pill.textContent = skyLabel(nextSky);
      }
    }, 60000);
  };

  M2D.unmount = function () {
    if (skyTimer) {
      clearInterval(skyTimer);
      skyTimer = null;
    }
    M2D.openChallenges = null;
    if (activeContainer) {
      activeContainer.innerHTML = '';
      activeContainer = null;
    }
  };

  M2D.getSkyPeriod = getSkyPeriod;
  window.FocuslyMountain2D = M2D;
}());
