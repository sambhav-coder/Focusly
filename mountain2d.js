/* ============================================================================
   FOCUSLY · mountain2d.js
   Cinematic 2.5D Mountain World (HTML5 Canvas + Parallax + Real Rock Textures)
   - Articulated IK Adventure Climber (helmet, backpack, harness, climbing shoes)
   - Physical Catenary/Wave Climbing Rope anchored to pitons & climber harness
   - Local-time Dynamic Sky (Day / Afternoon / Night) with atmospheric lighting
   - Goal-driven CHALLENGES modal (preserved from Focusly Supabase profile)
   - 2.5D only: NO Three.js, NO WebGL
   ========================================================================== */
(function () {
  'use strict';

  const M2D = {};
  let rafId = null;
  let skyTimer = null;
  let activeContainer = null;
  let cleanupFns = [];

  const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function getSkyPeriod(date) {
    const h = (date || new Date()).getHours();
    if (h >= 5 && h < 12) return 'morning';
    if (h >= 12 && h < 18) return 'afternoon';
    return 'night';
  }

  function skyLabel(period) {
    if (period === 'morning') return 'Daylight · Clear Ascent';
    if (period === 'afternoon') return 'Afternoon · Golden Hour';
    return 'Night · Alpine Moonlight';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  // 2-bone analytic Inverse Kinematics solver in 2D
  function solveIK(ax, ay, tx, ty, l1, l2, bendDir) {
    const dx = tx - ax;
    const dy = ty - ay;
    const maxD = (l1 + l2) * 0.985;
    const minD = Math.abs(l1 - l2) + 2;
    const d = clamp(Math.hypot(dx, dy), minD, maxD);
    const baseA = Math.atan2(dy, dx);
    const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
    const jointA = baseA + bendDir * Math.acos(cosA);
    const jx = ax + Math.cos(jointA) * l1;
    const jy = ay + Math.sin(jointA) * l1;
    const ex = ax + (dx / (Math.hypot(dx, dy) || 1)) * d;
    const ey = ay + (dy / (Math.hypot(dx, dy) || 1)) * d;
    return { jx: jx, jy: jy, ex: ex, ey: ey };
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

  function startCanvasEngine(canvas, section) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Load local licensed rock textures
    const rockImg = new Image();
    rockImg.src = 'assets/mountain/rock-texture.jpg';
    const ridgeImg = new Image();
    ridgeImg.src = 'assets/mountain/ridge-far.jpg';

    let rockPattern = null;
    rockImg.onload = function () {
      try { rockPattern = ctx.createPattern(rockImg, 'repeat'); } catch (_) {}
    };

    // Pre-generate subtle stars & wind dust particles
    const stars = [];
    for (let i = 0; i < 95; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random() * 0.62,
        r: 0.6 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8
      });
    }

    const clouds = [
      { x: 0.12, y: 0.18, s: 1.15, v: 0.0045, op: 0.34 },
      { x: 0.48, y: 0.12, s: 0.9, v: 0.0032, op: 0.28 },
      { x: 0.78, y: 0.24, s: 1.35, v: 0.0052, op: 0.24 },
      { x: 0.30, y: 0.32, s: 0.75, v: 0.0028, op: 0.20 }
    ];

    const motes = [];
    for (let i = 0; i < 28; i++) {
      motes.push({
        x: Math.random(),
        y: 0.15 + Math.random() * 0.8,
        vx: 0.008 + Math.random() * 0.015,
        vy: -0.003 + Math.random() * 0.006,
        r: 0.9 + Math.random() * 1.6,
        op: 0.12 + Math.random() * 0.26
      });
    }

    // Mouse / touch subtle camera parallax
    let targetCamX = 0;
    let targetCamY = 0;
    let camX = 0;
    let camY = 0;

    function onPointerMove(e) {
      if (REDUCED) return;
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 800;
      targetCamX = ((e.clientX / w) - 0.5) * 2;
      targetCamY = ((e.clientY / h) - 0.5) * 2;
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    cleanupFns.push(function () { window.removeEventListener('pointermove', onPointerMove); });

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = section.clientWidth || window.innerWidth;
      const h = section.clientHeight || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);
    cleanupFns.push(function () { window.removeEventListener('resize', resize); });

    // Natural craggy mountain ridge helper (in normalized 1440x900 world space)
    const MAIN_RIDGE = [
      [250, 900], [340, 825], [415, 760], [492, 692], [548, 646], [612, 580],
      [660, 526], [712, 468], [755, 412], [802, 355], [846, 298], [888, 250],
      [924, 212], [958, 214], [992, 248], [1045, 305], [1096, 376], [1165, 468],
      [1245, 560], [1345, 685], [1465, 815], [1480, 900]
    ];

    // Climbing holds along the sunlit left-center face (x, y in 1440x900 world)
    const HOLDS = [
      { x: 642, y: 632 },
      { x: 676, y: 594 },
      { x: 668, y: 552 },
      { x: 704, y: 516 },
      { x: 696, y: 472 },
      { x: 736, y: 438 },
      { x: 728, y: 396 },
      { x: 770, y: 364 }
    ];

    // Piton bolts anchored along the route up to the summit
    const PITONS = [
      { x: 580, y: 710 },
      { x: 668, y: 560 },
      { x: 745, y: 432 },
      { x: 830, y: 328 },
      { x: 924, y: 218 }
    ];

    // Compute world->screen transform so both desktop & mobile frame the summit + climber cleanly
    function getWorldTransform(vw, vh, driftX, driftY) {
      const isMobile = vw <= 768;
      // On desktop: show full 1440x900 composition; on mobile: focus around x=420..1120 so mountain + climber + summit fit heroically
      const worldW = isMobile ? 760 : 1440;
      const worldH = 900;
      const scale = Math.max(vw / worldW, vh / worldH);
      const focusX = isMobile ? 785 : 720;
      const offsetX = vw * 0.5 - focusX * scale + driftX;
      const offsetY = vh - worldH * scale + driftY;
      return { scale: scale, ox: offsetX, oy: offsetY, isMobile: isMobile };
    }

    function drawCloud(cx, cy, sc, alpha, tint) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      ctx.globalAlpha = alpha;
      const puffs = [
        [0, 0, 58, 22], [-42, 6, 36, 16], [48, 8, 42, 17], [-12, -12, 34, 18], [24, -10, 38, 20]
      ];
      puffs.forEach(function (p) {
        const g = ctx.createRadialGradient(p[0], p[1] - 4, 2, p[0], p[1], p[2]);
        g.addColorStop(0, tint);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p[0], p[1], p[2], p[3], 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    function drawClimber(hipX, hipY, reachPhase, stepPhase, lookUp, sky, t) {
      // Climbing pose targets derived from hold cycle
      const rHandTarget = {
        x: lerp(HOLDS[3].x, HOLDS[5].x, reachPhase),
        y: lerp(HOLDS[3].y, HOLDS[5].y, reachPhase)
      };
      const lHandTarget = {
        x: HOLDS[4].x - 16,
        y: HOLDS[4].y + 4
      };
      const rFootTarget = {
        x: HOLDS[1].x + 12,
        y: HOLDS[1].y + 8
      };
      const lFootTarget = {
        x: lerp(HOLDS[0].x - 10, HOLDS[2].x - 12, stepPhase),
        y: lerp(HOLDS[0].y + 10, HOLDS[2].y + 12, stepPhase)
      };

      const lean = -0.22 + Math.sin(t * 0.9) * 0.025;
      const shoulderX = hipX + Math.sin(lean) * 34;
      const shoulderY = hipY - Math.cos(lean) * 34;
      const headX = shoulderX + Math.sin(lean * 0.6) * 14;
      const headY = shoulderY - 14;

      // Solve 2-bone IK for limbs
      const rArm = solveIK(shoulderX + 4, shoulderY + 2, rHandTarget.x, rHandTarget.y, 21, 21, -1);
      const lArm = solveIK(shoulderX - 5, shoulderY + 2, lHandTarget.x, lHandTarget.y, 20, 20, -1);
      const rLeg = solveIK(hipX + 4, hipY + 2, rFootTarget.x, rFootTarget.y, 23, 23, 1);
      const lLeg = solveIK(hipX - 4, hipY + 2, lFootTarget.x, lFootTarget.y, 23, 23, 1);

      const isNight = sky === 'night';
      const isAfternoon = sky === 'afternoon';
      const jacketMain = isNight ? '#1e40af' : (isAfternoon ? '#1d4ed8' : '#2563eb');
      const jacketShade = isNight ? '#0f172a' : '#1e3a8a';
      const pantsColor = '#1f2937';

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Soft contact shadow onto the rock wall
      ctx.fillStyle = 'rgba(12, 7, 4, 0.42)';
      ctx.beginPath();
      ctx.ellipse(hipX + 10, hipY + 6, 22, 34, 0.35, 0, Math.PI * 2);
      ctx.fill();

      // Night Headlamp Cone casting onto rock holds
      if (isNight) {
        const beam = ctx.createRadialGradient(headX + 6, headY - 4, 4, headX + 72, headY - 46, 125);
        beam.addColorStop(0, 'rgba(254, 249, 195, 0.55)');
        beam.addColorStop(0.5, 'rgba(253, 224, 71, 0.16)');
        beam.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(headX + 4, headY - 4);
        ctx.lineTo(headX + 135, headY - 105);
        ctx.lineTo(headX + 150, headY - 15);
        ctx.closePath();
        ctx.fill();
      }

      // Back arm (left)
      ctx.strokeStyle = jacketShade;
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(shoulderX - 4, shoulderY + 2);
      ctx.lineTo(lArm.jx, lArm.jy);
      ctx.lineTo(lArm.ex, lArm.ey);
      ctx.stroke();

      // Back leg (left)
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.moveTo(hipX - 3, hipY + 2);
      ctx.lineTo(lLeg.jx, lLeg.jy);
      ctx.lineTo(lLeg.ex, lLeg.ey);
      ctx.stroke();

      // Climbing shoe (left)
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(lLeg.ex + 3, lLeg.ey, 6.5, 3.5, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Expedition Backpack behind torso
      ctx.save();
      ctx.translate(shoulderX - 11, shoulderY + 14);
      ctx.rotate(lean);
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.roundRect(-8, -14, 15, 28, 5);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-7, -15, 13, 5);
      ctx.restore();

      // Front leg (right)
      ctx.strokeStyle = pantsColor;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(hipX + 3, hipY + 2);
      ctx.lineTo(rLeg.jx, rLeg.jy);
      ctx.lineTo(rLeg.ex, rLeg.ey);
      ctx.stroke();

      // Climbing shoe (right)
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(rLeg.ex + 4, rLeg.ey, 7, 3.6, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Torso (alpine climbing jacket)
      ctx.strokeStyle = jacketMain;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(shoulderX, shoulderY);
      ctx.stroke();

      // Climbing Harness + Chalk Bag
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(hipX - 7, hipY - 2);
      ctx.lineTo(hipX + 7, hipY + 1);
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(hipX - 9, hipY + 4, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Front arm (right) reaching up
      ctx.strokeStyle = jacketMain;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(shoulderX + 4, shoulderY + 2);
      ctx.lineTo(rArm.jx, rArm.jy);
      ctx.lineTo(rArm.ex, rArm.ey);
      ctx.stroke();

      // Gloved hands
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(rArm.ex, rArm.ey, 3.8, 0, Math.PI * 2);
      ctx.arc(lArm.ex, lArm.ey, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Head + Helmet (subtle glance up toward summit)
      ctx.save();
      ctx.translate(headX, headY);
      ctx.rotate(-0.18 - lookUp * 0.22);
      // Face/neck
      ctx.fillStyle = '#eab676';
      ctx.beginPath();
      ctx.arc(0, 1, 7.5, 0, Math.PI * 2);
      ctx.fill();
      // Helmet shell
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, -1.5, 9, Math.PI * 0.95, Math.PI * 2.05);
      ctx.closePath();
      ctx.fill();
      // Helmet blue stripe & headlamp
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(-7, -3.5, 14, 2.5);
      ctx.fillStyle = isNight ? '#fef08a' : '#334155';
      ctx.beginPath();
      ctx.arc(7.5, -3.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
      return { harnessX: hipX - 2, harnessY: hipY - 1 };
    }

    function drawSummitTrophy(sx, sy, sky, t) {
      ctx.save();
      ctx.translate(sx, sy);

      // Volumetric golden light rays behind summit trophy
      const aura = ctx.createRadialGradient(0, -28, 4, 0, -28, 74);
      aura.addColorStop(0, sky === 'night' ? 'rgba(251, 191, 36, 0.42)' : 'rgba(254, 240, 138, 0.48)');
      aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -28, 74, 0, Math.PI * 2);
      ctx.fill();

      // Stone summit cairn / rock pedestal
      ctx.fillStyle = '#4a2c19';
      ctx.beginPath();
      ctx.moveTo(-26, 8);
      ctx.lineTo(-18, -4);
      ctx.lineTo(18, -4);
      ctx.lineTo(28, 8);
      ctx.closePath();
      ctx.fill();

      // Metallic trophy base
      ctx.fillStyle = '#29170b';
      ctx.fillRect(-13, -10, 26, 6);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-9, -14, 18, 4);

      // Metallic Gold Gradient for Cup
      const gold = ctx.createLinearGradient(-14, -46, 16, -14);
      gold.addColorStop(0, '#fef3c7');
      gold.addColorStop(0.35, '#fbbf24');
      gold.addColorStop(0.7, '#d97706');
      gold.addColorStop(1, '#78350f');

      // Stem
      ctx.fillStyle = gold;
      ctx.fillRect(-3, -24, 6, 10);

      // Handles
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(-11, -36, 6, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(11, -36, 6, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();

      // Cup body
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.moveTo(-12, -46);
      ctx.lineTo(12, -46);
      ctx.quadraticCurveTo(10, -24, 0, -24);
      ctx.quadraticCurveTo(-10, -24, -12, -46);
      ctx.closePath();
      ctx.fill();

      // Specular highlight glint
      const glint = 0.45 + 0.4 * Math.sin(t * 2.2);
      ctx.fillStyle = 'rgba(255, 255, 255, ' + glint.toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(-4, -38, 2.2, 7, 0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function frame(now) {
      const t = REDUCED ? 0 : now * 0.001;
      const vw = section.clientWidth || window.innerWidth;
      const vh = section.clientHeight || window.innerHeight;
      const sky = getSkyPeriod();
      if (section.getAttribute('data-sky') !== sky) {
        section.setAttribute('data-sky', sky);
        const pill = section.querySelector('#m2d-sky-pill');
        if (pill) pill.textContent = skyLabel(sky);
      }

      // Smooth camera easing
      camX += (targetCamX - camX) * 0.05;
      camY += (targetCamY - camY) * 0.05;

      // Climbing cycle (8.5s natural climb + pause + reset loop)
      const cycle = REDUCED ? 0.35 : ((t % 8.5) / 8.5);
      let climbLift = 0;
      let reachPhase = 0;
      let stepPhase = 0;
      let lookUp = 0;

      if (cycle < 0.25) {
        // Phase 1: Reach arm up to next rock hold
        reachPhase = smoothstep(cycle / 0.25);
        climbLift = 0;
      } else if (cycle < 0.5) {
        // Phase 2: Step foot up onto ledge
        reachPhase = 1;
        stepPhase = smoothstep((cycle - 0.25) / 0.25);
      } else if (cycle < 0.78) {
        // Phase 3: Pull body upwards & shift weight
        reachPhase = 1 - smoothstep((cycle - 0.5) / 0.28) * 0.35;
        stepPhase = 1 - smoothstep((cycle - 0.5) / 0.28) * 0.35;
        climbLift = smoothstep((cycle - 0.5) / 0.28);
      } else {
        // Phase 4: Brief rest & glance toward summit
        const p4 = (cycle - 0.78) / 0.22;
        lookUp = Math.sin(p4 * Math.PI);
        climbLift = 1 - smoothstep(clamp((p4 - 0.55) / 0.45, 0, 1));
        reachPhase = (1 - climbLift) * 0.2;
        stepPhase = 0;
      }

      const breathe = REDUCED ? 0 : Math.sin(t * 0.55) * 4;
      const tr = getWorldTransform(vw, vh, -camX * 16 + breathe, -camY * 10 - climbLift * 14);

      ctx.clearRect(0, 0, vw, vh);

      // 1. Sky Dome
      const skyGrad = ctx.createLinearGradient(0, 0, 0, vh);
      if (sky === 'morning') {
        skyGrad.addColorStop(0, '#134ea8');
        skyGrad.addColorStop(0.45, '#3b82f6');
        skyGrad.addColorStop(0.82, '#93c5fd');
        skyGrad.addColorStop(1, '#dbeafe');
      } else if (sky === 'afternoon') {
        skyGrad.addColorStop(0, '#172554');
        skyGrad.addColorStop(0.32, '#5b2c5c');
        skyGrad.addColorStop(0.68, '#d96b27');
        skyGrad.addColorStop(1, '#f59e0b');
      } else {
        skyGrad.addColorStop(0, '#030611');
        skyGrad.addColorStop(0.45, '#0b142c');
        skyGrad.addColorStop(0.85, '#172445');
        skyGrad.addColorStop(1, '#24345c');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, vw, vh);

      // 2. Stars (Night) or Sun / Moon
      if (sky === 'night') {
        stars.forEach(function (st) {
          const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
          ctx.fillStyle = 'rgba(248, 250, 252, ' + tw.toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(st.x * vw - camX * 4, st.y * vh - camY * 3, st.r, 0, Math.PI * 2);
          ctx.fill();
        });
        // Realistic shaded moon
        const mx = vw * 0.80 - camX * 6;
        const my = vh * 0.18 - camY * 4;
        const mGlow = ctx.createRadialGradient(mx, my, 12, mx, my, 110);
        mGlow.addColorStop(0, 'rgba(241, 245, 249, 0.38)');
        mGlow.addColorStop(1, 'rgba(148, 163, 184, 0)');
        ctx.fillStyle = mGlow;
        ctx.beginPath();
        ctx.arc(mx, my, 110, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(mx, my, 26, 0, Math.PI * 2);
        ctx.fill();
        // Subtle moon craters
        ctx.fillStyle = 'rgba(100, 116, 139, 0.25)';
        ctx.beginPath();
        ctx.arc(mx - 7, my - 5, 5, 0, Math.PI * 2);
        ctx.arc(mx + 8, my + 6, 3.8, 0, Math.PI * 2);
        ctx.arc(mx + 3, my - 9, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const sx = vw * (sky === 'afternoon' ? 0.76 : 0.82) - camX * 6;
        const sy = vh * (sky === 'afternoon' ? 0.32 : 0.18) - camY * 4;
        const sGlow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 180);
        sGlow.addColorStop(0, sky === 'afternoon' ? 'rgba(254, 240, 138, 0.95)' : 'rgba(255, 251, 235, 0.92)');
        sGlow.addColorStop(0.35, sky === 'afternoon' ? 'rgba(251, 146, 60, 0.36)' : 'rgba(186, 230, 253, 0.32)');
        sGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = sGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, 180, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Slowly drifting atmospheric clouds
      const cloudTint = sky === 'night' ? 'rgba(148, 163, 184, 0.14)' : (sky === 'afternoon' ? 'rgba(254, 215, 170, 0.55)' : 'rgba(255, 255, 255, 0.72)');
      clouds.forEach(function (c) {
        const cx = ((c.x + t * c.v) % 1.25 - 0.12) * vw - camX * 10;
        const cy = c.y * vh - camY * 6;
        drawCloud(cx, cy, c.s, c.op, cloudTint);
      });

      // 4. Distant Atmospheric Mountain Silhouettes (Parallax)
      ctx.save();
      ctx.translate(-camX * 8, -camY * 5);
      const farGrad = ctx.createLinearGradient(0, vh * 0.42, 0, vh);
      if (sky === 'night') {
        farGrad.addColorStop(0, '#1e293b');
        farGrad.addColorStop(1, '#090d16');
      } else if (sky === 'afternoon') {
        farGrad.addColorStop(0, '#7c4a3a');
        farGrad.addColorStop(1, '#3b2117');
      } else {
        farGrad.addColorStop(0, '#6d7f99');
        farGrad.addColorStop(1, '#3c4b61');
      }
      ctx.fillStyle = farGrad;
      ctx.beginPath();
      ctx.moveTo(-40, vh + 20);
      ctx.lineTo(-40, vh * 0.72);
      ctx.lineTo(vw * 0.14, vh * 0.58);
      ctx.lineTo(vw * 0.31, vh * 0.65);
      ctx.lineTo(vw * 0.48, vh * 0.52);
      ctx.lineTo(vw * 0.67, vh * 0.62);
      ctx.lineTo(vw * 0.85, vh * 0.50);
      ctx.lineTo(vw + 40, vh * 0.63);
      ctx.lineTo(vw + 40, vh + 20);
      ctx.closePath();
      ctx.fill();

      // Atmospheric valley mist between far mountains and main massif
      const mistGrad = ctx.createLinearGradient(0, vh * 0.55, 0, vh * 0.88);
      mistGrad.addColorStop(0, 'rgba(255,255,255,0)');
      mistGrad.addColorStop(0.5, sky === 'night' ? 'rgba(30, 41, 59, 0.35)' : (sky === 'afternoon' ? 'rgba(253, 186, 116, 0.24)' : 'rgba(224, 242, 254, 0.32)'));
      mistGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(-40, vh * 0.55, vw + 80, vh * 0.33);
      ctx.restore();

      // 5. Main Brown Mountain Massif (World Space with Photographic Rock Texture)
      ctx.save();
      ctx.translate(tr.ox, tr.oy);
      ctx.scale(tr.scale, tr.scale);

      // Clip main craggy silhouette
      ctx.save();
      ctx.beginPath();
      MAIN_RIDGE.forEach(function (pt, idx) {
        if (idx === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      });
      ctx.closePath();
      ctx.clip();

      // Base warm brown rock gradient
      const baseRock = ctx.createLinearGradient(420, 210, 1280, 900);
      baseRock.addColorStop(0, '#8c5835');
      baseRock.addColorStop(0.45, '#5e371f');
      baseRock.addColorStop(1, '#2b170c');
      ctx.fillStyle = baseRock;
      ctx.fillRect(240, 200, 1260, 720);

      // Overlay real photographic rock texture (rock-texture.jpg)
      if (rockImg.complete && rockImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = sky === 'night' ? 0.38 : 0.62;
        ctx.drawImage(rockImg, 250, 210, 1230, 700);
        ctx.restore();
      } else if (rockPattern) {
        ctx.fillStyle = rockPattern;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(240, 200, 1260, 720);
        ctx.globalAlpha = 1;
      }

      // Directional East-side cliff shadow for realistic 2.5D sculptural relief
      const rightShadow = ctx.createLinearGradient(890, 212, 1340, 700);
      rightShadow.addColorStop(0, 'rgba(18, 10, 6, 0.25)');
      rightShadow.addColorStop(0.55, 'rgba(14, 8, 5, 0.68)');
      rightShadow.addColorStop(1, 'rgba(8, 5, 3, 0.88)');
      ctx.fillStyle = rightShadow;
      ctx.beginPath();
      ctx.moveTo(924, 212);
      ctx.lineTo(958, 214);
      ctx.lineTo(1480, 815);
      ctx.lineTo(1480, 900);
      ctx.lineTo(860, 900);
      ctx.lineTo(895, 560);
      ctx.closePath();
      ctx.fill();

      // Atmospheric lighting tint on mountain face based on local time
      if (sky === 'afternoon') {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
        ctx.fillRect(240, 200, 1260, 720);
      } else if (sky === 'night') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
        ctx.fillRect(240, 200, 1260, 720);
      }

      // Natural rock ledges / holds along the climbing route
      HOLDS.forEach(function (hd) {
        ctx.fillStyle = 'rgba(12, 7, 4, 0.55)';
        ctx.beginPath();
        ctx.ellipse(hd.x, hd.y + 4, 14, 5, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = sky === 'night' ? '#7c553a' : '#b88258';
        ctx.beginPath();
        ctx.ellipse(hd.x, hd.y, 12, 4, -0.15, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore(); // end mountain clip

      // 6. Summit Trophy on Peak (940, 212)
      drawSummitTrophy(940, 212, sky, t);

      // 7. Articulated Climber
      const baseHipX = 688;
      const baseHipY = 508 - climbLift * 28;
      const harness = drawClimber(baseHipX, baseHipY, reachPhase, stepPhase, lookUp, sky, t);

      // 8. Physical Climbing Rope (connected to Pitons & Climber Harness with gentle sway)
      const ropePts = [
        PITONS[0],
        { x: harness.harnessX, y: harness.harnessY },
        PITONS[1],
        PITONS[2],
        PITONS[3],
        PITONS[4]
      ];
      ctx.save();
      // Rope shadow
      ctx.strokeStyle = 'rgba(10, 6, 3, 0.45)';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ropePts.forEach(function (p, i) {
        const sway = (i === 0 || i === 1) ? 0 : Math.sin(t * 1.7 + i) * 3.5;
        if (i === 0) ctx.moveTo(p.x + 3, p.y + 4);
        else {
          const prev = ropePts[i - 1];
          const midX = (prev.x + p.x) * 0.5 + sway;
          const midY = (prev.y + p.y) * 0.5 + 12;
          ctx.quadraticCurveTo(midX + 3, midY + 4, p.x + 3, p.y + 4);
        }
      });
      ctx.stroke();

      // Main dynamic rope
      ctx.strokeStyle = sky === 'night' ? '#d97706' : '#f59e0b';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ropePts.forEach(function (p, i) {
        const sway = (i === 0 || i === 1) ? 0 : Math.sin(t * 1.7 + i) * 3.5;
        if (i === 0) ctx.moveTo(p.x, p.y);
        else {
          const prev = ropePts[i - 1];
          const midX = (prev.x + p.x) * 0.5 + sway;
          const midY = (prev.y + p.y) * 0.5 + 12;
          ctx.quadraticCurveTo(midX, midY, p.x, p.y);
        }
      });
      ctx.stroke();

      // Metallic piton bolts
      PITONS.forEach(function (pt) {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });
      ctx.restore();

      ctx.restore(); // end world transform

      // 9. Subtle Foreground Wind Motes / Dust Particles
      if (!REDUCED) {
        motes.forEach(function (m) {
          const px = ((m.x + t * m.vx) % 1.05) * vw;
          const py = ((m.y + t * m.vy + 1) % 1.0) * vh;
          ctx.fillStyle = sky === 'afternoon'
            ? 'rgba(254, 240, 138, ' + m.op.toFixed(2) + ')'
            : 'rgba(248, 250, 252, ' + (m.op * 0.7).toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(px, py, m.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      if (!REDUCED) {
        rafId = requestAnimationFrame(frame);
      }
    }

    rafId = requestAnimationFrame(frame);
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
    section.setAttribute('aria-label', 'Focusly 2.5D Mountain World');

    section.innerHTML =
      '<canvas class="m2d-canvas" id="m2d-canvas" aria-hidden="true"></canvas>' +
      '<div class="m2d-vignette" aria-hidden="true"></div>' +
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

    const canvas = section.querySelector('#m2d-canvas');
    if (canvas) startCanvasEngine(canvas, section);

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
        if ((selectedTrack === 'dsa' || selectedTrack === 'flutter') && window.FocuslyApp && FocuslyApp.goPath) {
          closeChallenges();
          FocuslyApp.goPath('/' + selectedTrack);
          return;
        }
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

    M2D.openChallenges = openChallenges;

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
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (skyTimer) {
      clearInterval(skyTimer);
      skyTimer = null;
    }
    cleanupFns.forEach(function (fn) { try { fn(); } catch (_) {} });
    cleanupFns = [];
    M2D.openChallenges = null;
    if (activeContainer) {
      activeContainer.innerHTML = '';
      activeContainer = null;
    }
  };

  M2D.getSkyPeriod = getSkyPeriod;
  window.FocuslyMountain2D = M2D;
}());
