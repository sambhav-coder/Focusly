// Focusly 3D — Procedural hill-station summit scene (Three.js r160, global `THREE`).
//
// Implements the module contract in docs/DATA-CONTRACT.md §7:
//   window.Focusly3D = { init, setProgress, setAvatarState, playIntroClimb,
//                        getEnvironmentInfo, setCertificateUnlocked, destroy }
//
// Everything is procedural (canvas textures + generated geometry): no external
// assets, no imports, no dependencies beyond the global THREE from the CDN.
window.Focusly3D = (function () {
  'use strict';

  // ==========================================================================
  // Constants
  // ==========================================================================

  const TOTAL_STEPS = 36;              // stone steps spiralling to the summit
  const INTRO_CLIMB_STEPS = 2;         // intro climbs exactly stair indices 0 → 2
  const INTRO_CLIMB_DURATION = 2.5;    // seconds for the two-step climb
  const INTRO_FOCUS_DURATION = 1.5;    // seconds for the cinematic push-in
  const PERIOD_CHECK_INTERVAL = 60000; // re-evaluate time-of-day every minute

  // Real synodic moon phase: epoch = 2000-01-06 18:14 UTC, one cycle = 29.53 d.
  const SYNODIC_MONTH_DAYS = 29.530588853;
  const NEW_MOON_EPOCH_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

  const MOON_PHASE_NAMES = [
    'New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous',
    'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'
  ];

  const AVATAR_STATES = ['idle', 'walk', 'climb', 'celebrate', 'rest'];

  // Environment palettes per period. Raw numbers only — THREE objects are
  // created lazily inside init() because THREE may not be loaded at parse time.
  const PERIOD_PALETTES = {
    morning: { // 05:00–11:59 — warm golden sun, light blue sky, long shadows
      sky: 0x9ecdf2, fog: 0xcadcef, fogDensity: 0.013,
      hemiSky: 0xdff1ff, hemiGround: 0x4a3b2c, hemiIntensity: 0.75,
      sunColor: 0xffd9a2, sunIntensity: 1.35, sunPos: [34, 13, 10],
      rimIntensity: 0.40, starOpacity: 0, cloudOpacity: 0.85, cloudColor: 0xffffff,
      moonOpacity: 0, dustOpacity: 0.40
    },
    afternoon: { // 12:00–16:59 — clear blue sky, bright strong light
      sky: 0x5eb0f5, fog: 0xbcd9f2, fogDensity: 0.011,
      hemiSky: 0xcfe8ff, hemiGround: 0x54432f, hemiIntensity: 0.85,
      sunColor: 0xfff6e6, sunIntensity: 1.9, sunPos: [16, 44, 20],
      rimIntensity: 0.35, starOpacity: 0, cloudOpacity: 0.60, cloudColor: 0xffffff,
      moonOpacity: 0, dustOpacity: 0.50
    },
    evening: { // 17:00–18:59 — orange/pink/purple sunset, sun near horizon
      sky: 0xd08aa8, fog: 0xe5a17c, fogDensity: 0.015,
      hemiSky: 0xf3c9a8, hemiGround: 0x3b2b33, hemiIntensity: 0.60,
      sunColor: 0xff8a4c, sunIntensity: 1.15, sunPos: [-36, 7, 14],
      rimIntensity: 0.45, starOpacity: 0.25, cloudOpacity: 0.80, cloudColor: 0xffb98a,
      moonOpacity: 0.35, dustOpacity: 0.45
    },
    night: { // 19:00–04:59 — dark blue/purple sky, stars, moon, moonlight
      sky: 0x121334, fog: 0x141a40, fogDensity: 0.017,
      hemiSky: 0x2a3566, hemiGround: 0x0b0e1e, hemiIntensity: 0.45,
      sunColor: 0x9fb4ff, sunIntensity: 0.30, sunPos: [-22, 30, -18],
      rimIntensity: 0.25, starOpacity: 1, cloudOpacity: 0.30, cloudColor: 0x8b93c9,
      moonOpacity: 1, dustOpacity: 0.15
    }
  };

  // Craters baked into the moon texture: [x, y, radius, depth] in disc space.
  const MOON_CRATERS = [
    [-0.32, 0.24, 0.19, 0.30], [0.27, -0.16, 0.22, 0.34], [0.05, 0.42, 0.13, 0.24],
    [-0.16, -0.44, 0.16, 0.26], [0.44, 0.31, 0.11, 0.20], [-0.52, -0.08, 0.13, 0.22],
    [0.16, 0.08, 0.10, 0.18], [-0.06, -0.10, 0.15, 0.24], [0.50, -0.42, 0.10, 0.18],
    [-0.38, -0.60, 0.09, 0.16], [0.02, -0.66, 0.11, 0.18], [-0.10, 0.66, 0.10, 0.16]
  ];

  // ==========================================================================
  // Module state
  // ==========================================================================

  let renderer = null, scene = null, camera = null;
  let hemiLight = null, sunLight = null, rimLight = null;
  let active = false;
  let animId = null, lastFrameTime = 0;
  let periodTimer = null;
  let reducedMotion = false;

  // Progression & intro cinematic
  let targetProgress = 0, smoothProgress = 0;
  let intro = null;            // { phase:'climb'|'focus', t, progress, onDone }
  let introTimeout = null;
  let introDoneFallback = null;

  // Time-of-day environment
  let envCurrent = null, envTarget = null, currentPeriod = null;
  let starMat = null, cloudMat = null, dustMat = null, dust = null;
  let cloudData = [];

  // Moon
  let moonGroup = null, moonMat = null, moonGlowMat = null;
  let moonCanvas = null, moonTex = null, drawnMoonPhase = -1;

  // World
  let stairPoints = [];
  let certGroup = null, certFrameMat = null, certFaceMat = null, certGlowMat = null;
  let certGlowMesh = null;
  let certUnlocked = false, certUnlockAmount = 0;
  let certDimColor = null, certBrightColor = null;

  // Avatar
  let robotRoot = null, bodyGroup = null;
  let leftLeg = null, rightLeg = null, leftArm = null, rightArm = null;
  let badgeGroup = null;
  let avatarState = 'idle';
  let spinOffset = 0;
  let pathSpeed = 0;
  const pose = {
    legL: 0, legR: 0, armLX: 0, armRX: 0,
    armLZ: -0.08, armRZ: 0.08, bob: 0, lean: 0
  };

  // Scratch vectors — created in init() (THREE must exist first)
  let camPos = null, camLook = null, desiredPos = null, desiredLook = null;
  let pathPos = null, pathDir = null, pathTmpA = null, pathTmpB = null;

  // ==========================================================================
  // Pure helpers (no THREE usage)
  // ==========================================================================

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeInOutCubic(u) {
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  function easeOutCubic(u) { return 1 - Math.pow(1 - u, 3); }

  // Local hour → environment period (04:00–04:59 stays night).
  function getTimeOfDay(hour) {
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 19) return 'evening';
    return 'night';
  }

  // Synodic phase in 0..1 (0 = new moon, 0.5 = full moon).
  function computeMoonPhase(date) {
    const days = (date.getTime() - NEW_MOON_EPOCH_MS) / 86400000;
    let phase = (days % SYNODIC_MONTH_DAYS) / SYNODIC_MONTH_DAYS;
    if (phase < 0) phase += 1;
    return phase;
  }

  // Buckets each key phase in the middle of its name (±1/16 tolerance).
  function moonPhaseName(phase) {
    const idx = Math.floor(((phase + 1 / 16) % 1) * 8);
    return MOON_PHASE_NAMES[idx];
  }

  function pixelRatioFor(width) {
    const dpr = window.devicePixelRatio || 1;
    return Math.min(dpr, width < 768 ? 1.5 : 2);
  }

  function wordWrap(ctx, text, maxWidth, maxLines) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
        if (lines.length === maxLines) break;
      } else {
        line = test;
      }
    }
    if (line && lines.length < maxLines) lines.push(line);
    return lines;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // ==========================================================================
  // Procedural textures (canvas)
  // ==========================================================================

  // Subtle crater/mottle field for the moon surface, in disc space [-1, 1].
  function moonSurface(x, y) {
    let v = 0.72 + 0.28 * Math.sin(x * 8.7 + y * 6.3) * Math.cos(y * 7.9 - x * 5.1);
    v = v * 0.75 + 0.25 * (0.5 + 0.5 * Math.sin(x * 21.4 + 2.1) * Math.cos(y * 19.7 - 1.3));
    for (let i = 0; i < MOON_CRATERS.length; i++) {
      const c = MOON_CRATERS[i];
      const dx = x - c[0], dy = y - c[1];
      const t = Math.sqrt(dx * dx + dy * dy) / c[2];
      if (t < 1) v -= c[3] * (1 - t * t);
    }
    return clamp(v, 0.15, 1);
  }

  // Draws the lit fraction + terminator for `phase` directly in screen space.
  // The sphere's UVs are remapped so one canvas pixel == one screen pixel of
  // the orthographic moon disc, which makes all 8 phases geometrically correct.
  function drawMoonTexture(canvas, phase) {
    const W = canvas.width, H = canvas.height;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(W, H);
    const data = img.data;
    const alpha = Math.PI * (1 - 2 * phase); // sun direction angle for this phase
    const lx = Math.sin(alpha), lz = Math.cos(alpha);

    for (let py = 0; py < H; py++) {
      const sy = 1 - ((py + 0.5) / H) * 2;
      for (let px = 0; px < W; px++) {
        const sx = ((px + 0.5) / W) * 2 - 1;
        const i = (py * W + px) * 4;
        const d2 = sx * sx + sy * sy;
        let r, g, b;
        if (d2 >= 1) {
          // Behind the limb — never visible on the front hemisphere.
          r = 8; g = 10; b = 22;
        } else {
          const z = Math.sqrt(1 - d2);
          const lit = smoothstep(-0.045, 0.045, sx * lx + z * lz);
          const surf = moonSurface(sx, sy);
          const limb = 0.72 + 0.28 * z; // gentle limb darkening
          const v = (0.10 + 0.90 * lit * surf) * limb;
          r = 255 * v; g = 250 * v; b = 238 * v;
        }
        data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function createCloudTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 128);
    for (let i = 0; i < 9; i++) {
      const cx = 34 + ((i * 61) % 190);
      const cy = 56 + ((i * 37) % 34);
      const r = 26 + ((i * 23) % 34);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, 'rgba(255,255,255,0.85)');
      grad.addColorStop(0.55, 'rgba(255,255,255,0.38)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }

  function createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.3, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return canvas;
  }

  // Floating name label above the avatar (canvas sprite texture).
  function createNameLabelTexture(name) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const label = String(name || 'CLIMBER').trim().toUpperCase() || 'CLIMBER';

    let fontSize = 58;
    ctx.font = 'bold ' + fontSize + 'px sans-serif';
    while (ctx.measureText(label).width > 430 && fontSize > 26) {
      fontSize -= 4;
      ctx.font = 'bold ' + fontSize + 'px sans-serif';
    }

    roundRectPath(ctx, 14, 22, 484, 84, 22);
    ctx.fillStyle = 'rgba(6, 10, 22, 0.74)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(212, 163, 89, 0.9)';
    ctx.stroke();

    ctx.font = 'bold ' + fontSize + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fafaf9';
    ctx.fillText(label, 256, 65, 430);
    return canvas;
  }

  // Fallback photo badge when the user's image cannot be loaded.
  function createInitialsTexture(name) {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, '#12324a');
    grad.addColorStop(1, '#0b1b2e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(128, 128, 116, 0, Math.PI * 2);
    ctx.stroke();
    const initials = String(name || 'F').trim().split(/\s+/)
      .map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    ctx.fillStyle = '#e6b86a';
    ctx.font = 'bold 96px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials || 'F', 128, 136);
    return canvas;
  }

  // Summit plaque: uses window.FOCUSLY_CERTIFICATE_TEXT when it is a string,
  // otherwise draws a generic CERTIFICATE OF APPRECIATION plaque.
  function createCertificateTexture(user) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 680;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1024, 680);
    grad.addColorStop(0, '#120e0b');
    grad.addColorStop(0.5, '#1d1815');
    grad.addColorStop(1, '#141923');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 680);

    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, 976, 632);
    ctx.strokeStyle = 'rgba(212, 163, 89, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(46, 46, 932, 588);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#e6b86a';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('CERTIFICATE OF APPRECIATION', 512, 130);

    ctx.fillStyle = '#a8a29e';
    ctx.font = '22px sans-serif';
    ctx.fillText('AWARDED TO', 512, 200);

    const displayName = (user && user.name ? user.name : 'FOCUSLY CLIMBER').toUpperCase();
    ctx.fillStyle = '#fafaf9';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText(displayName.slice(0, 24), 512, 280);

    const custom = typeof window.FOCUSLY_CERTIFICATE_TEXT === 'string'
      ? window.FOCUSLY_CERTIFICATE_TEXT.trim() : '';
    const body = custom || 'For reaching the summit of focused practice on Focusly.';
    ctx.fillStyle = '#d6d3d1';
    ctx.font = '26px sans-serif';
    const lines = wordWrap(ctx, body, 760, 3);
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 512, 356 + i * 38);
    }

    ctx.fillStyle = '#34d399';
    ctx.font = '22px monospace';
    ctx.fillText('FOCUSLY • ZERO-DISTRACTION SUMMIT', 512, 540);

    ctx.beginPath();
    ctx.arc(850, 566, 44, 0, Math.PI * 2);
    ctx.fillStyle = '#d4a359';
    ctx.fill();
    ctx.fillStyle = '#120e0b';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('★', 850, 578);

    return canvas;
  }

  // ==========================================================================
  // Environment (time-of-day palettes with smooth cross-fade)
  // ==========================================================================

  function buildEnv(palette) {
    return {
      sky: new THREE.Color(palette.sky),
      fog: new THREE.Color(palette.fog),
      fogDensity: palette.fogDensity,
      hemiSky: new THREE.Color(palette.hemiSky),
      hemiGround: new THREE.Color(palette.hemiGround),
      hemiIntensity: palette.hemiIntensity,
      sunColor: new THREE.Color(palette.sunColor),
      sunIntensity: palette.sunIntensity,
      sunPos: new THREE.Vector3(palette.sunPos[0], palette.sunPos[1], palette.sunPos[2]),
      rimIntensity: palette.rimIntensity,
      starOpacity: palette.starOpacity,
      cloudOpacity: palette.cloudOpacity,
      cloudColor: new THREE.Color(palette.cloudColor),
      moonOpacity: palette.moonOpacity,
      dustOpacity: palette.dustOpacity
    };
  }

  function lerpEnv(a, b, k) {
    a.sky.lerp(b.sky, k);
    a.fog.lerp(b.fog, k);
    a.fogDensity += (b.fogDensity - a.fogDensity) * k;
    a.hemiSky.lerp(b.hemiSky, k);
    a.hemiGround.lerp(b.hemiGround, k);
    a.hemiIntensity += (b.hemiIntensity - a.hemiIntensity) * k;
    a.sunColor.lerp(b.sunColor, k);
    a.sunIntensity += (b.sunIntensity - a.sunIntensity) * k;
    a.sunPos.lerp(b.sunPos, k);
    a.rimIntensity += (b.rimIntensity - a.rimIntensity) * k;
    a.starOpacity += (b.starOpacity - a.starOpacity) * k;
    a.cloudOpacity += (b.cloudOpacity - a.cloudOpacity) * k;
    a.cloudColor.lerp(b.cloudColor, k);
    a.moonOpacity += (b.moonOpacity - a.moonOpacity) * k;
    a.dustOpacity += (b.dustOpacity - a.dustOpacity) * k;
  }

  function applyEnv(e, time) {
    scene.background.copy(e.sky);
    scene.fog.color.copy(e.fog);
    scene.fog.density = e.fogDensity;

    hemiLight.color.copy(e.hemiSky);
    hemiLight.groundColor.copy(e.hemiGround);
    hemiLight.intensity = e.hemiIntensity;

    sunLight.color.copy(e.sunColor);
    sunLight.intensity = e.sunIntensity;
    sunLight.position.copy(e.sunPos);

    rimLight.intensity = e.rimIntensity;

    const twinkle = reducedMotion ? 1 : 0.82 + 0.18 * Math.sin(time * 1.7);
    starMat.opacity = e.starOpacity * twinkle;

    cloudMat.opacity = e.cloudOpacity;
    cloudMat.color.copy(e.cloudColor);

    moonMat.opacity = e.moonOpacity;
    moonGlowMat.opacity = e.moonOpacity * 0.55;
    moonGroup.visible = e.moonOpacity > 0.02;

    dustMat.opacity = e.dustOpacity;
  }

  // Picks the period palette; called at init and every 60 seconds.
  function refreshEnvironmentTarget() {
    const period = getTimeOfDay(new Date().getHours());
    if (period !== currentPeriod || !envTarget) {
      currentPeriod = period;
      envTarget = buildEnv(PERIOD_PALETTES[period]);
    }
    // Redraw the moon texture once the phase has drifted visibly.
    const phase = computeMoonPhase(new Date());
    if (moonCanvas && Math.abs(phase - drawnMoonPhase) > 0.01) {
      drawMoonTexture(moonCanvas, phase);
      drawnMoonPhase = phase;
      moonTex.needsUpdate = true;
    }
  }

  function getEnvironmentInfo() {
    const now = new Date();
    const phase = computeMoonPhase(now);
    return {
      timeOfDay: getTimeOfDay(now.getHours()),
      moonPhase: phase,
      moonName: moonPhaseName(phase)
    };
  }

  // ==========================================================================
  // World building
  // ==========================================================================

  // Smooth hill-station mountain height function (shared by terrain, stairs,
  // trees, rocks and the summit certificate so everything sits on the ground).
  function getMountainHeight(x, z) {
    const r = Math.sqrt(x * x + z * z);
    const mainPeak = 19.5 * Math.exp(-(r * r) / 200);
    const ridge1 = 2.6 * Math.sin(x * 0.18) * Math.cos(z * 0.16) * Math.exp(-(r * r) / 520);
    const ridge2 = 1.2 * Math.sin(x * 0.42 + z * 0.35) * Math.exp(-(r * r) / 400);
    const foothills = 3.2 * Math.sin(x * 0.08 + 1.2) * Math.cos(z * 0.09 - 0.6);
    const detail = 0.35 * Math.sin(x * 0.9) * Math.cos(z * 0.85);
    return Math.max(-1.5, mainPeak + ridge1 + ridge2 + foothills * 0.45 + detail);
  }

  function nearStairs(x, z, minDist) {
    const d2 = minDist * minDist;
    for (let i = 0; i < stairPoints.length; i++) {
      const p = stairPoints[i];
      const dx = p.x - x, dz = p.z - z;
      if (dx * dx + dz * dz < d2) return true;
    }
    return false;
  }

  // Vertex-coloured terrain (110×110 segments ≈ 24k triangles) + pine forest.
  function buildTerrain() {
    const group = new THREE.Group();

    const geo = new THREE.PlaneGeometry(110, 110, 110, 110);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cForest = new THREE.Color(0x1f3524);
    const cEarth = new THREE.Color(0x5b3b24);
    const cRock = new THREE.Color(0x825738);
    const cRidge = new THREE.Color(0xa67c58);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getMountainHeight(x, z);
      pos.setY(i, y);

      if (y < 2.2) {
        tmp.copy(cForest).lerp(cEarth, Math.max(0, y / 2.2));
      } else if (y < 9.5) {
        tmp.copy(cEarth).lerp(cRock, (y - 2.2) / 7.3);
      } else {
        tmp.copy(cRock).lerp(cRidge, Math.min(1, (y - 9.5) / 8.5));
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.92, metalness: 0.04
    }));
    terrain.receiveShadow = true;
    group.add(terrain);

    // Pine trees scattered by golden angle on the lower slopes.
    const pineMat1 = new THREE.MeshStandardMaterial({ color: 0x1b3b26, roughness: 0.9 });
    const pineMat2 = new THREE.MeshStandardMaterial({ color: 0x264d33, roughness: 0.9 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.95 });
    const trunkGeo = new THREE.CylinderGeometry(0.09, 0.14, 0.85, 7);
    const coneGeo1 = new THREE.ConeGeometry(0.7, 1.7, 8);
    const coneGeo2 = new THREE.ConeGeometry(0.5, 1.3, 8);

    for (let i = 0; i < 90; i++) {
      const ang = i * 2.39996; // golden angle distribution
      const dist = 13 + (i % 14) * 1.9;
      const tx = Math.cos(ang) * dist;
      const tz = Math.sin(ang) * dist;
      const ty = getMountainHeight(tx, tz);
      if (ty > 8 || nearStairs(tx, tz, 1.8)) continue;

      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 0.4;
      const f1 = new THREE.Mesh(coneGeo1, i % 2 === 0 ? pineMat1 : pineMat2);
      f1.position.y = 1.45;
      const f2 = new THREE.Mesh(coneGeo2, i % 2 === 0 ? pineMat2 : pineMat1);
      f2.position.y = 2.2;
      tree.add(trunk, f1, f2);
      tree.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
      const s = 0.75 + (i % 5) * 0.18;
      tree.scale.set(s, s, s);
      tree.position.set(tx, ty - 0.15, tz);
      group.add(tree);
    }

    // Scattered boulders (single instanced draw call).
    const rockGeo = new THREE.IcosahedronGeometry(0.5, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x6f6257, roughness: 0.95, metalness: 0.05, flatShading: true
    });
    const rockCount = 44;
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    const dummy = new THREE.Object3D();
    let placed = 0;
    for (let i = 0; i < 500 && placed < rockCount; i++) {
      const ang = i * 2.39996;
      const dist = 4.5 + (i % 21) * 2.3;
      if (dist > 52) continue;
      const rx = Math.cos(ang) * dist;
      const rz = Math.sin(ang) * dist;
      const ry = getMountainHeight(rx, rz);
      if (ry > 12 || nearStairs(rx, rz, 1.8)) continue;
      const s = 0.35 + ((i * 37) % 100) / 100 * 0.9;
      dummy.position.set(rx, ry - 0.05, rz);
      dummy.rotation.set((i % 5) * 0.3, (i % 7) * 0.9, (i % 3) * 0.4);
      dummy.scale.set(s, s * 0.75, s);
      dummy.updateMatrix();
      rocks.setMatrixAt(placed++, dummy.matrix);
    }
    rocks.count = placed;
    rocks.castShadow = true;
    rocks.receiveShadow = true;
    group.add(rocks);

    return group;
  }

  // Stone stairs spiralling to the summit: steps, glowing trail ribbon and
  // trail marker posts. Fills `stairPoints`, the path the avatar rides on.
  function buildStairs() {
    stairPoints = [];
    const stairGroup = new THREE.Group();

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7a6552, roughness: 0.85, metalness: 0.08 });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xd4a359, emissive: 0xd4a359, emissiveIntensity: 0.35, roughness: 0.4
    });
    const trailMat = new THREE.MeshStandardMaterial({
      color: 0xd4a359, emissive: 0xd4a359, emissiveIntensity: 0.5, roughness: 0.35
    });
    const stepGeo = new THREE.BoxGeometry(1.9, 0.34, 1.15);
    const postGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.9, 8);
    const capGeo = new THREE.SphereGeometry(0.1, 10, 10);

    const trailTopPoints = [];
    for (let i = 0; i < TOTAL_STEPS; i++) {
      const t = i / (TOTAL_STEPS - 1);
      const angle = -0.8 + t * Math.PI * 1.55;
      const radius = 15.5 * (1 - t * 0.86) + 1.4;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = getMountainHeight(x, z) + 0.18;
      stairPoints.push(new THREE.Vector3(x, y, z));
      trailTopPoints.push(new THREE.Vector3(x, y + 0.19, z));

      const step = new THREE.Mesh(stepGeo, stoneMat);
      step.position.set(x, y, z);
      step.lookAt(0, y, 0);
      step.castShadow = true;
      step.receiveShadow = true;
      stairGroup.add(step);

      // Trail marker posts every 4th step (plus the summit step).
      if (i % 4 === 0 || i === TOTAL_STEPS - 1) {
        const nl = Math.hypot(x, z) || 1;
        const px = x + (x / nl) * 1.05;
        const pz = z + (z / nl) * 1.05;
        const groundY = getMountainHeight(px, pz);
        const post = new THREE.Mesh(postGeo, stoneMat);
        post.position.set(px, groundY + 0.45, pz);
        post.castShadow = true;
        const cap = new THREE.Mesh(capGeo, trimMat);
        cap.position.set(px, groundY + 0.95, pz);
        stairGroup.add(post, cap);
      }
    }

    // Soft glowing ribbon tracing the whole stair path.
    const trailCurve = new THREE.CatmullRomCurve3(trailTopPoints);
    const trail = new THREE.Mesh(new THREE.TubeGeometry(trailCurve, 220, 0.07, 6, false), trailMat);
    trail.castShadow = false;
    stairGroup.add(trail);

    scene.add(stairGroup);
  }

  // Drifting soft cloud sprites around mid altitude.
  function buildClouds() {
    const tex = new THREE.CanvasTexture(createCloudTexture());
    tex.colorSpace = THREE.SRGBColorSpace;
    cloudMat = new THREE.SpriteMaterial({
      map: tex, transparent: true, depthWrite: false, opacity: 0.7, fog: true
    });
    const group = new THREE.Group();
    cloudData = [];
    for (let i = 0; i < 8; i++) {
      const sprite = new THREE.Sprite(cloudMat);
      const radius = 15 + (i % 4) * 6;
      const y = 8 + (i % 5) * 2.1;
      const sx = 11 + (i % 3) * 6;
      sprite.scale.set(sx, sx * 0.42, 1);
      sprite.position.set(Math.cos(i * 1.9) * radius, y, Math.sin(i * 1.9) * radius);
      group.add(sprite);
      cloudData.push({
        mesh: sprite,
        angle: i * 1.9,
        speed: 0.006 + (i % 3) * 0.003, // slow drift, radians/second
        radius: radius,
        y: y,
        phase: i * 1.3
      });
    }
    scene.add(group);
  }

  // Star field on the upper sky shell (visible only at evening/night).
  function buildStars() {
    const count = 450;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const white = new THREE.Color(0xffffff);
    const blue = new THREE.Color(0xcfe0ff);
    const warm = new THREE.Color(0xffe9c4);
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // Uniform distribution over the upper hemisphere (above the horizon).
      const y = 0.03 + Math.random() * 0.97;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const az = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(az) * r * 150;
      positions[i * 3 + 1] = y * 150;
      positions[i * 3 + 2] = Math.sin(az) * r * 150;

      const roll = i % 20;
      if (roll < 12) tmp.copy(white);
      else if (roll < 16) tmp.copy(blue);
      else tmp.copy(warm);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    starMat = new THREE.PointsMaterial({
      size: 0.7, vertexColors: true, transparent: true, opacity: 0,
      depthWrite: false, fog: false, sizeAttenuation: true
    });
    const stars = new THREE.Points(geo, starMat);
    stars.renderOrder = 1;
    scene.add(stars);
  }

  // Rewrites sphere UVs so texture space == orthographic screen space of the
  // disc (u = 0.5 + x/2r, v = 0.5 + y/2r). Back-hemisphere vertices sample
  // mirrored pixels but are always depth-hidden by the front hemisphere.
  function makeScreenSpaceUVs(geo, radius) {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i,
        0.5 + (pos.getX(i) / radius) * 0.5,
        0.5 + (pos.getY(i) / radius) * 0.5);
    }
    uv.needsUpdate = true;
  }

  // Moon sphere with a procedurally drawn phase texture + additive glow halo.
  function buildMoon() {
    const phase = computeMoonPhase(new Date());
    moonCanvas = document.createElement('canvas');
    moonCanvas.width = 256;
    moonCanvas.height = 256;
    drawMoonTexture(moonCanvas, phase);
    drawnMoonPhase = phase;

    moonTex = new THREE.CanvasTexture(moonCanvas);
    moonTex.colorSpace = THREE.SRGBColorSpace;

    const radius = 5;
    const geo = new THREE.SphereGeometry(radius, 48, 32);
    makeScreenSpaceUVs(geo, radius);

    moonMat = new THREE.MeshBasicMaterial({
      map: moonTex, transparent: true, opacity: 1,
      fog: false, depthWrite: false
    });
    const moonMesh = new THREE.Mesh(geo, moonMat);
    moonMesh.renderOrder = 4;

    const glowTex = new THREE.CanvasTexture(createGlowTexture());
    glowTex.colorSpace = THREE.SRGBColorSpace;
    moonGlowMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0xcfd8ff, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    const glow = new THREE.Sprite(moonGlowMat);
    glow.scale.set(26, 26, 1);
    glow.renderOrder = 5;

    moonGroup = new THREE.Group();
    moonGroup.add(glow, moonMesh);
    moonGroup.visible = false;
    scene.add(moonGroup);
  }

  // Fine golden dust motes for atmospheric depth.
  function buildDust() {
    const count = 350;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 90;
      positions[i + 1] = Math.random() * 34 + 1;
      positions[i + 2] = (Math.random() - 0.5) * 90;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    dustMat = new THREE.PointsMaterial({
      color: 0xfde68a, size: 0.15, transparent: true, opacity: 0.4,
      depthWrite: false, fog: false
    });
    return new THREE.Points(geo, dustMat);
  }

  // Physical certificate plaque on the summit pedestal.
  function buildCertificate(user) {
    const peakY = getMountainHeight(0, 0);
    const group = new THREE.Group();
    group.position.set(0, peakY + 0.6, 0);

    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.7, 0.85, 16),
      new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.7, metalness: 0.2 })
    );
    ped.position.y = -0.3;
    ped.castShadow = true;
    ped.receiveShadow = true;
    group.add(ped);

    const certTex = new THREE.CanvasTexture(createCertificateTexture(user));
    certTex.colorSpace = THREE.SRGBColorSpace;

    certFrameMat = new THREE.MeshStandardMaterial({
      color: 0xd4a359, metalness: 0.85, roughness: 0.2,
      emissive: 0xd4a359, emissiveIntensity: 0.05
    });
    certFaceMat = new THREE.MeshBasicMaterial({ map: certTex, color: 0x777777 });
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 2.65, 0.14),
      [certFrameMat, certFrameMat, certFrameMat, certFrameMat, certFaceMat, certFaceMat]
    );
    plaque.position.y = 1.65;
    plaque.castShadow = true;
    group.add(plaque);

    // Additive halo that only lights up once the certificate is unlocked.
    certGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffc978, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.6), certGlowMat);
    glow.position.set(0, 1.65, -0.14);
    glow.renderOrder = 3;
    group.add(glow);
    certGlowMesh = glow;

    certGroup = group;
    return group;
  }

  // ==========================================================================
  // Robot avatar (sculpted body, photo badge, floating name label)
  // ==========================================================================

  // Legs pivot at the hips and arms at the shoulders: geometries are shifted
  // so the mesh origin IS the joint, which keeps feet planted while swinging.
  function buildRobot(user) {
    robotRoot = new THREE.Group();   // sits exactly on the stair path
    bodyGroup = new THREE.Group();   // breathing bob + lean apply here only
    robotRoot.add(bodyGroup);

    const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, metalness: 0.82, roughness: 0.22 });
    const darkJointMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.75, roughness: 0.35 });
    const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.88, roughness: 0.2 });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.45, 8, 16), titaniumMat);
    torso.position.y = 1.25;
    bodyGroup.add(torso);

    const reactor = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 10, 24), cyanGlowMat);
    reactor.position.set(0, 1.32, 0.34);
    bodyGroup.add(reactor);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), titaniumMat);
    head.position.y = 2.02;
    bodyGroup.add(head);

    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.33, 0.16, 20, 1, false, -0.9, 1.8),
      darkJointMat
    );
    visor.position.set(0, 2.02, 0.02);
    bodyGroup.add(visor);

    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), cyanGlowMat);
    eyeL.position.set(-0.11, 2.03, 0.31);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.11;
    bodyGroup.add(eyeL, eyeR);

    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.26, 8), goldMat);
    fin.position.set(0, 2.38, -0.05);
    bodyGroup.add(fin);

    // Legs (hip pivot at y 0.75, foot at local y ≈ 0.09)
    const legGeo = new THREE.CapsuleGeometry(0.11, 0.44, 6, 12);
    legGeo.translate(0, -0.33, 0);
    leftLeg = new THREE.Mesh(legGeo, darkJointMat);
    leftLeg.position.set(-0.19, 0.75, 0);
    rightLeg = new THREE.Mesh(legGeo, darkJointMat);
    rightLeg.position.set(0.19, 0.75, 0);
    robotRoot.add(leftLeg, rightLeg);

    // Arms (shoulder pivot at y 1.54)
    const armGeo = new THREE.CapsuleGeometry(0.09, 0.42, 6, 12);
    armGeo.translate(0, -0.3, 0);
    leftArm = new THREE.Mesh(armGeo, titaniumMat);
    leftArm.position.set(-0.48, 1.54, 0);
    rightArm = new THREE.Mesh(armGeo, titaniumMat);
    rightArm.position.set(0.48, 1.54, 0);
    bodyGroup.add(leftArm, rightArm);

    leftLeg.castShadow = rightLeg.castShadow = true;
    leftArm.castShadow = rightArm.castShadow = true;
    torso.castShadow = true;
    head.castShadow = true;

    // Holographic photo badge hovering above the helmet.
    badgeGroup = new THREE.Group();
    badgeGroup.position.y = 3.25;
    robotRoot.add(badgeGroup);
    const targetGroup = badgeGroup;

    const applyBadge = function (tex) {
      // Ignore loads that resolve after destroy() or after a re-init.
      if (!active || badgeGroup !== targetGroup) { tex.dispose(); return; }
      tex.colorSpace = THREE.SRGBColorSpace;
      const badge = new THREE.Mesh(
        new THREE.CircleGeometry(0.62, 32),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true })
      );
      badge.name = 'avatarBillboard';
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.64, 0.72, 32),
        new THREE.MeshBasicMaterial({ color: 0xd4a359, side: THREE.DoubleSide, transparent: true })
      );
      ring.name = 'avatarBillboardRing';
      badgeGroup.add(badge, ring);
    };

    const fallback = function () {
      const tex = new THREE.CanvasTexture(createInitialsTexture(user && user.name));
      applyBadge(tex);
    };
    if (user && user.avatarDataUrl) {
      new THREE.TextureLoader().load(user.avatarDataUrl, applyBadge, undefined, fallback);
    } else {
      fallback();
    }

    // Floating name label above the badge.
    const labelTex = new THREE.CanvasTexture(createNameLabelTexture(user && user.name));
    labelTex.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelTex, transparent: true, depthWrite: false, fog: false
    }));
    label.scale.set(2.6, 0.65, 1);
    label.position.y = 4.2;
    robotRoot.add(label);

    return robotRoot;
  }

  // ==========================================================================
  // Avatar placement + animation states
  // ==========================================================================

  // Samples the stair path at progress p (0..1) with linear interpolation
  // between adjacent stair points — the avatar never floats or teleports.
  function samplePath(p, out) {
    const n = stairPoints.length;
    const f = clamp(p, 0, 1) * (n - 1);
    const i0 = Math.floor(f);
    const i1 = Math.min(n - 1, i0 + 1);
    out.lerpVectors(stairPoints[i0], stairPoints[i1], f - i0);
    return out;
  }

  function placeAvatar(progress) {
    const eps = 1 / Math.max(1, stairPoints.length - 1);
    samplePath(progress, pathPos);
    if (progress >= 1) {
      samplePath(Math.max(progress - eps, 0), pathTmpA);
      pathDir.subVectors(pathPos, pathTmpA);
    } else {
      samplePath(Math.min(progress + eps, 1), pathTmpA);
      pathDir.subVectors(pathTmpA, pathPos);
    }
    if (pathDir.lengthSq() < 1e-8) pathDir.set(1, 0, 0);
    else pathDir.normalize();

    // Feet (local y 0.09) rest exactly on the step top (point y + 0.17).
    robotRoot.position.set(pathPos.x, pathPos.y + 0.08, pathPos.z);
    const yaw = Math.atan2(pathDir.x, pathDir.z);
    robotRoot.rotation.set(0, yaw + spinOffset, 0);

    return pathPos;
  }

  // Distinct behaviours per state; targets are smoothed so transitions blend.
  function updateAvatarPose(dt, time, state) {
    let legL = 0, legR = 0, armLX = 0, armRX = 0;
    let armLZ = -0.08, armRZ = 0.08, bob = 0, lean = 0;

    if (state === 'walk') {
      const freq = 4.5 + Math.min(pathSpeed * 0.9, 5.5);
      const ph = time * freq;
      const swing = Math.sin(ph) * 0.55;
      legL = swing; legR = -swing;
      armLX = -swing * 0.8; armRX = swing * 0.8;
      bob = Math.sin(ph * 2) * 0.045;
      lean = 0.05;
    } else if (state === 'climb') {
      const freq = 4.0 + Math.min(pathSpeed * 0.6, 4.0);
      const ph = time * freq;
      const swing = Math.sin(ph) * 0.75;
      legL = swing; legR = -swing;
      armLX = -swing * 1.1 - 0.5; // arms reach up-forward
      armRX = swing * 1.1 - 0.5;
      armLZ = -0.3; armRZ = 0.3;
      bob = Math.sin(ph * 2) * 0.05;
      lean = 0.16;
    } else if (state === 'celebrate') {
      const swing = Math.sin(time * 8) * 0.15;
      legL = swing; legR = -swing;
      armLZ = -2.5; armRZ = 2.5; // arms up in a V
      armLX = -0.15; armRX = -0.15;
      bob = Math.abs(Math.sin(time * 5.5)) * 0.32; // hop
      lean = 0;
    } else if (state === 'rest') {
      // Settled onto the next step: legs forward, body lowered, slow breathing.
      legL = -0.6; legR = -0.6;
      armLX = 0.15; armRX = 0.15;
      armLZ = -0.18; armRZ = 0.18;
      bob = -0.3 + Math.sin(time * 1.2) * 0.015;
      lean = -0.08;
    } else { // idle — gentle breathing
      bob = Math.sin(time * 1.6) * 0.02;
      lean = 0;
    }

    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 9);
    pose.legL += (legL - pose.legL) * k;
    pose.legR += (legR - pose.legR) * k;
    pose.armLX += (armLX - pose.armLX) * k;
    pose.armRX += (armRX - pose.armRX) * k;
    pose.armLZ += (armLZ - pose.armLZ) * k;
    pose.armRZ += (armRZ - pose.armRZ) * k;
    pose.bob += (bob - pose.bob) * k;
    pose.lean += (lean - pose.lean) * k;

    leftLeg.rotation.x = pose.legL;
    rightLeg.rotation.x = pose.legR;
    leftArm.rotation.x = pose.armLX;
    rightArm.rotation.x = pose.armRX;
    leftArm.rotation.z = pose.armLZ;
    rightArm.rotation.z = pose.armRZ;
    bodyGroup.position.y = pose.bob;
    bodyGroup.rotation.x = pose.lean;

    // Celebrate spins in place, then eases back to face the trail.
    if (state === 'celebrate') {
      spinOffset += dt * 2.6;
    } else if (spinOffset !== 0) {
      spinOffset *= Math.max(0, 1 - dt * 3);
      if (Math.abs(spinOffset) < 0.001) spinOffset = 0;
    }
  }

  // ==========================================================================
  // Scene lifecycle
  // ==========================================================================

  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext &&
        (c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  }

  function normaliseOpts(raw) {
    const o = raw || {};
    let user = null;
    if (o && typeof o === 'object' && o.user && typeof o.user === 'object') {
      user = o.user;
    } else if (o && typeof o === 'object' &&
      ('name' in o || 'goals' in o || 'avatarDataUrl' in o)) {
      user = o; // legacy shape: init(canvas, userObject)
    }
    let rm = false;
    if (typeof o.reducedMotion === 'boolean') rm = o.reducedMotion;
    else if (window.matchMedia) rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {
      user: user,
      progress: typeof o.progress === 'number' ? o.progress : 0,
      reducedMotion: rm,
      onWebGLFallback: typeof o.onWebGLFallback === 'function' ? o.onWebGLFallback : null,
      onIntroClimbDone: typeof o.onIntroClimbDone === 'function' ? o.onIntroClimbDone : null,
      certificateUnlocked: o.certificateUnlocked === true
    };
  }

  function onResize() {
    if (!renderer || !camera) return;
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatioFor(w));
    renderer.setSize(w, h);
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stopLoop();
    } else if (active) {
      lastFrameTime = 0;
      startLoop();
    }
  }

  function startLoop() {
    if (animId === null && active) animId = requestAnimationFrame(animate);
  }

  function stopLoop() {
    if (animId !== null) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  function init(canvasEl, rawOpts) {
    destroy();
    const opts = normaliseOpts(rawOpts);

    if (!window.THREE || !hasWebGL()) {
      if (opts.onWebGLFallback) opts.onWebGLFallback();
      return false;
    }
    if (!canvasEl) return false;

    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: false });
    } catch (e) {
      renderer = null;
      if (opts.onWebGLFallback) opts.onWebGLFallback();
      return false;
    }

    active = true;
    reducedMotion = opts.reducedMotion;
    introDoneFallback = opts.onIntroClimbDone;
    certUnlocked = opts.certificateUnlocked;
    certUnlockAmount = certUnlocked ? 1 : 0;
    avatarState = 'idle';
    spinOffset = 0;
    pathSpeed = 0;
    targetProgress = clamp(opts.progress, 0, 1);
    smoothProgress = targetProgress;

    renderer.setPixelRatio(pixelRatioFor(window.innerWidth));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9ecdf2);
    scene.fog = new THREE.FogExp2(0xcadcef, 0.013);

    camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 220);

    // Scratch vectors now that THREE exists.
    camPos = new THREE.Vector3();
    camLook = new THREE.Vector3();
    desiredPos = new THREE.Vector3();
    desiredLook = new THREE.Vector3();
    pathPos = new THREE.Vector3();
    pathDir = new THREE.Vector3();
    pathTmpA = new THREE.Vector3();
    pathTmpB = new THREE.Vector3();
    certDimColor = new THREE.Color(0x777777);
    certBrightColor = new THREE.Color(0xffffff);

    hemiLight = new THREE.HemisphereLight(0xdff1ff, 0x4a3b2c, 0.75);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xffd9a2, 1.35);
    sunLight.position.set(34, 13, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -45;
    sunLight.shadow.camera.right = 45;
    sunLight.shadow.camera.top = 45;
    sunLight.shadow.camera.bottom = -45;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 140;
    sunLight.shadow.bias = -0.0006;
    sunLight.shadow.normalBias = 0.03;
    sunLight.shadow.camera.updateProjectionMatrix();
    scene.add(sunLight, sunLight.target);

    rimLight = new THREE.DirectionalLight(0x38bdf8, 0.4);
    rimLight.position.set(-20, 16, -18);
    scene.add(rimLight);

    // Environment starts on the current period's palette (no fade-in flash).
    refreshEnvironmentTarget();
    envCurrent = buildEnv(PERIOD_PALETTES[currentPeriod]);

    // Stairs first: terrain scattering (trees, rocks) avoids the stair path.
    buildStairs();
    scene.add(buildTerrain());
    buildClouds();
    buildStars();
    buildMoon();
    dust = buildDust();
    scene.add(dust);
    scene.add(buildRobot(opts.user));
    scene.add(buildCertificate(opts.user));

    // Camera starts exactly at the orbital pose for the initial progress.
    computeOrbitalCamera(smoothProgress, desiredPos, desiredLook);
    camPos.copy(desiredPos);
    camLook.copy(desiredLook);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    periodTimer = setInterval(refreshEnvironmentTarget, PERIOD_CHECK_INTERVAL);

    lastFrameTime = 0;
    startLoop();
    return true;
  }

  function disposeMaterialTextures(material, seen) {
    const keys = ['map', 'lightMap', 'aoMap', 'emissiveMap', 'bumpMap', 'normalMap',
      'displacementMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'specularMap', 'envMap'];
    for (let i = 0; i < keys.length; i++) {
      const tex = material[keys[i]];
      if (tex && !seen.has(tex)) {
        seen.add(tex);
        tex.dispose();
      }
    }
  }

  function disposeSceneResources(root) {
    const seenGeo = new Set();
    const seenMat = new Set();
    const seenTex = new Set();
    root.traverse(function (obj) {
      if (obj.geometry && !seenGeo.has(obj.geometry)) {
        seenGeo.add(obj.geometry);
        obj.geometry.dispose();
      }
      if (!obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i];
        if (seenMat.has(m)) continue;
        seenMat.add(m);
        disposeMaterialTextures(m, seenTex);
        m.dispose();
      }
    });
    // Textures created but not (yet) attached to any object.
    if (moonTex && !seenTex.has(moonTex)) moonTex.dispose();
  }

  function destroy() {
    active = false;
    stopLoop();
    if (periodTimer !== null) {
      clearInterval(periodTimer);
      periodTimer = null;
    }
    if (introTimeout !== null) {
      clearTimeout(introTimeout);
      introTimeout = null;
    }
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);

    intro = null;
    if (scene) {
      disposeSceneResources(scene);
      scene = null;
    }
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }

    camera = null;
    hemiLight = sunLight = rimLight = null;
    starMat = cloudMat = dustMat = dust = null;
    cloudData = [];
    moonGroup = moonMat = moonGlowMat = null;
    moonCanvas = moonTex = null;
    drawnMoonPhase = -1;
    certGroup = certFrameMat = certFaceMat = certGlowMat = certGlowMesh = null;
    certDimColor = certBrightColor = null;
    robotRoot = bodyGroup = badgeGroup = null;
    leftLeg = rightLeg = leftArm = rightArm = null;
    camPos = camLook = desiredPos = desiredLook = null;
    pathPos = pathDir = pathTmpA = pathTmpB = null;
    stairPoints = [];
    envCurrent = envTarget = null;
    currentPeriod = null;
    introDoneFallback = null;
    smoothProgress = targetProgress = 0;
    pose.legL = pose.legR = pose.armLX = pose.armRX = 0;
    pose.armLZ = -0.08; pose.armRZ = 0.08;
    pose.bob = pose.lean = 0;
  }

  // ==========================================================================
  // Intro climb & camera
  // ==========================================================================

  function computeOrbitalCamera(p, outPos, outLook) {
    const camAngle = -0.35 + p * 1.45;
    const camDist = 20 - p * 7.2;
    const camY = 7.5 + p * 14.5;
    outPos.set(Math.cos(camAngle) * camDist, camY, Math.sin(camAngle) * camDist);
    outLook.set(0, 7.5 + p * 12, 0);
  }

  // Cinematic framing of the avatar: medium follow shot while climbing, then
  // a push-in that arcs around and frames the robot for the hand-off.
  function computeIntroCamera(outPos, outLook) {
    const ax = robotRoot.position.x, ay = robotRoot.position.y, az = robotRoot.position.z;
    let ox = ax, oz = az;
    const len = Math.hypot(ox, oz);
    if (len < 0.5) { ox = 1; oz = 0; } else { ox /= len; oz /= len; }

    let dist, height;
    if (intro.phase === 'climb') {
      const u = easeOutCubic(clamp(intro.t / INTRO_CLIMB_DURATION, 0, 1));
      dist = 9.5 - 2.0 * u;
      height = 3.6 - 0.4 * u;
    } else {
      const u = easeInOutCubic(clamp(intro.t / INTRO_FOCUS_DURATION, 0, 1));
      dist = 7.5 - 2.8 * u;
      height = 3.2 - 0.9 * u;
      const sway = Math.sin(u * Math.PI) * 0.18; // gentle lateral arc
      const c = Math.cos(sway), s = Math.sin(sway);
      const nx = ox * c - oz * s;
      const nz = ox * s + oz * c;
      ox = nx;
      oz = nz;
    }
    outLook.set(ax, ay + 1.5, az);
    outPos.set(ax + ox * dist, ay + height, az + oz * dist);
  }

  function advanceIntro(dt) {
    intro.t += dt;
    if (intro.phase === 'climb') {
      const u = clamp(intro.t / INTRO_CLIMB_DURATION, 0, 1);
      intro.progress = easeInOutCubic(u) * (INTRO_CLIMB_STEPS / (stairPoints.length - 1));
      if (u >= 1) {
        intro.phase = 'focus';
        intro.t = 0;
      }
    } else if (intro.phase === 'focus' && intro.t >= INTRO_FOCUS_DURATION) {
      finishIntro();
    }
  }

  function finishIntro() {
    if (!intro) return;
    const endP = INTRO_CLIMB_STEPS / Math.max(1, stairPoints.length - 1);
    smoothProgress = endP;
    targetProgress = endP;
    const cb = intro.onDone;
    intro = null;
    if (cb) cb();
  }

  function updateCamera(dt) {
    if (intro) {
      computeIntroCamera(desiredPos, desiredLook);
    } else {
      computeOrbitalCamera(smoothProgress, desiredPos, desiredLook);
    }
    const rate = intro ? 3.0 : 4.5;
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * rate);
    camPos.lerp(desiredPos, k);
    camLook.lerp(desiredLook, k);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  // Keeps the moon high in the visible sky: placed along the current view
  // direction (offset in yaw/pitch) so it stays framed while the camera orbits.
  function updateMoon() {
    const dir = pathTmpB.copy(camLook).sub(camPos);
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, -1);
    dir.normalize();
    const yaw = Math.atan2(dir.x, dir.z) + 0.5;
    const pitch = clamp(Math.asin(clamp(dir.y, -1, 1)) + 0.26, 0.08, 0.6);
    const cp = Math.cos(pitch);
    moonGroup.position.set(
      camPos.x + Math.sin(yaw) * cp * 150,
      camPos.y + Math.sin(pitch) * 150,
      camPos.z + Math.cos(yaw) * cp * 150
    );
    moonGroup.lookAt(camPos);
  }

  // ==========================================================================
  // Animation loop
  // ==========================================================================

  function animate() {
    animId = null;
    if (!active || document.hidden) return;

    const now = performance.now();
    const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 0.016;
    lastFrameTime = now;
    const time = now * 0.001;

    // 1. Intro timeline (overrides scroll progress while running).
    if (intro) advanceIntro(dt);

    // 2. Progress smoothing (instant under reduced motion).
    let effectiveProgress;
    if (intro) {
      effectiveProgress = intro.progress;
    } else if (reducedMotion) {
      smoothProgress = targetProgress;
      effectiveProgress = smoothProgress;
    } else {
      smoothProgress += (targetProgress - smoothProgress) * (1 - Math.exp(-dt * 4.5));
      effectiveProgress = smoothProgress;
    }

    // 3. Place the avatar on the stair path and track path speed for gait.
    const prevX = robotRoot ? robotRoot.position.x : 0;
    const prevY = robotRoot ? robotRoot.position.y : 0;
    const prevZ = robotRoot ? robotRoot.position.z : 0;
    placeAvatar(effectiveProgress);
    if (!reducedMotion && dt > 0) {
      const moved = Math.sqrt(
        Math.pow(robotRoot.position.x - prevX, 2) +
        Math.pow(robotRoot.position.y - prevY, 2) +
        Math.pow(robotRoot.position.z - prevZ, 2));
      pathSpeed += (moved / dt - pathSpeed) * Math.min(1, dt * 5);
    }

    // 4. Avatar pose (intro climbs, otherwise app-driven state).
    const state = intro && intro.phase === 'climb' ? 'climb' : avatarState;
    updateAvatarPose(dt, time, state);

    // Badge gently bobs with the hologram.
    if (badgeGroup && !reducedMotion) {
      badgeGroup.position.y = 3.25 + Math.sin(time * 1.8) * 0.08;
    }
    const badge = badgeGroup && badgeGroup.getObjectByName('avatarBillboard');
    const ring = badgeGroup && badgeGroup.getObjectByName('avatarBillboardRing');
    if (badge) badge.lookAt(camera.position);
    if (ring) ring.lookAt(camera.position);

    // 5. Environment cross-fade toward the current period's palette.
    const envK = reducedMotion ? 1 : 1 - Math.exp(-dt * 0.7);
    lerpEnv(envCurrent, envTarget, envK);
    applyEnv(envCurrent, time);

    // 6. Sky bodies, clouds, dust, certificate.
    if (moonGroup && moonGroup.visible) updateMoon();
    if (!reducedMotion) {
      for (let i = 0; i < cloudData.length; i++) {
        const c = cloudData[i];
        c.angle += c.speed * dt;
        c.mesh.position.set(
          Math.cos(c.angle) * c.radius,
          c.y + Math.sin(time * 0.15 + c.phase) * 0.6,
          Math.sin(c.angle) * c.radius
        );
      }
      dust.rotation.y = time * 0.01;
    }

    if (certGroup) {
      const bobY = reducedMotion ? 0 : Math.sin(time * 1.8) * 0.18;
      certGroup.position.y = getMountainHeight(0, 0) + 0.6 + bobY;
      certGroup.rotation.y = reducedMotion ? 0.6 : time * 0.35;
      const target = certUnlocked ? 1 : 0;
      certUnlockAmount += (target - certUnlockAmount) *
        (reducedMotion ? 1 : 1 - Math.exp(-dt * 3));
      const pulse = reducedMotion ? 0 : Math.sin(time * 2.2);
      certFrameMat.emissiveIntensity = 0.05 + certUnlockAmount * (0.7 + 0.35 * pulse);
      certFaceMat.color.lerpColors(certDimColor, certBrightColor, certUnlockAmount);
      certGlowMat.opacity = certUnlockAmount * (0.30 + 0.12 * pulse);
      certGlowMesh.visible = certGlowMat.opacity > 0.01;
    }

    // 7. Camera (cinematic during intro, orbital scroll follow otherwise).
    updateCamera(dt);

    renderer.render(scene, camera);
    startLoop();
  }

  // ==========================================================================
  // Public API (docs/DATA-CONTRACT.md §7)
  // ==========================================================================

  function setProgress(p) {
    if (typeof p !== 'number' || !isFinite(p)) return;
    targetProgress = clamp(p, 0, 1);
  }

  // Legacy alias used by app.js — identical behaviour.
  function setScrollProgress(p) {
    setProgress(p);
  }

  function setAvatarState(s) {
    if (AVATAR_STATES.indexOf(s) !== -1) avatarState = s;
  }

  function playIntroClimb(onDone) {
    const cb = typeof onDone === 'function' ? onDone : introDoneFallback;
    if (!active || stairPoints.length < 2) {
      if (cb) cb();
      return;
    }
    const endP = INTRO_CLIMB_STEPS / (stairPoints.length - 1);

    if (reducedMotion) {
      // Snap to the end of the two-step climb, no camera choreography.
      smoothProgress = endP;
      targetProgress = endP;
      intro = null;
      if (introTimeout !== null) clearTimeout(introTimeout);
      introTimeout = setTimeout(function () {
        introTimeout = null;
        if (cb) cb();
      }, 300);
      return;
    }

    if (intro) return; // a climb is already running
    smoothProgress = 0;
    targetProgress = 0;
    intro = { phase: 'climb', t: 0, progress: 0, onDone: cb };
  }

  function setCertificateUnlocked(unlocked) {
    certUnlocked = !!unlocked;
  }

  return {
    init: init,
    setProgress: setProgress,
    setScrollProgress: setScrollProgress,
    setAvatarState: setAvatarState,
    playIntroClimb: playIntroClimb,
    getEnvironmentInfo: getEnvironmentInfo,
    setCertificateUnlocked: setCertificateUnlocked,
    destroy: destroy
  };
})();
