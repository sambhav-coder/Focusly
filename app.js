/* ============================================================================
   FOCUSLY · app.js
   Boot sequence: cinematic intro → AIMERS registration → welcome → mountain
   (3D) → first challenge → routing, topbar, timer, zen mode.
   ========================================================================== */
(function () {
  'use strict';

  const D = document;
  const $ = id => D.getElementById(id);
  const $$ = (sel, root) => Array.prototype.slice.call((root || D).querySelectorAll(sel));
  const q = (sel, root) => (root || D).querySelector(sel);

  const REDUCED = !!(D.defaultView && D.defaultView.matchMedia &&
    D.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const INTRO_SLIDES = [
    { file: 'assets/intro/study.jpg' },
    { file: 'assets/intro/code.jpg' },
    { file: 'assets/bg/dsa/night-code.jpg' },
    { file: 'assets/bg/dsa/library-study.jpg' },
    { file: 'assets/bg/flutter/devices.jpg' },
    { file: 'assets/bg/dsa/keyboard.jpg' }
  ];
  const REG_QUOTES = [
    'Life rewards those who refuse to quit when it gets hard.',
    'In the middle of every difficulty lies opportunity.',
    'Your life changes the moment you choose discipline over comfort.',
    'Live with purpose, build with patience, and trust your journey.',
    'Every day is a second chance to rewrite your story.',
    'Do not wait for an easier life; become stronger through the climb.'
  ];

  // Preload intro & registration photos to avoid crossfade flicker
  INTRO_SLIDES.forEach(s => { const im = new Image(); im.src = s.file; });

  let route = { name: 'home', params: {} };
  let introAborted = false;
  let mountainAlive = false;
  let climbInProgress = false;
  let sceneEnvChip = null;
  let firstClimbDone = false;

  const store = () => window.FocuslyStore;
  const st = () => window.FocuslyStore.getState();

  /* ========================================================== UTILITIES */
  function h(html) {
    const t = D.createElement('template');
    t.innerHTML = String(html).trim();
    return t.content.firstElementChild;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  /* Re-focus the control the user was on after a view re-render. */
  const FOCUS_KEYS = ['topic', 'concept', 'problem', 'day', 'idx', 'act', 'tab', 'switch', 'route', 'go', 'issue', 'time'];
  function focusKeyOf(el) {
    if (!el || el === D.body || !el.closest) return null;
    if (!D.getElementById('main-content') || !D.getElementById('main-content').contains(el)) return null;
    const parts = [];
    FOCUS_KEYS.forEach(k => {
      const v = el.getAttribute && el.getAttribute('data-' + k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()));
      if (v != null) parts.push('[data-' + k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()) + '="' + v.replace(/"/g, '\\"') + '"]');
    });
    if (!parts.length) return el.id ? '#' + el.id : null;
    return parts.join('') + (el.tagName === 'INPUT' ? '' : '');
  }

  /* =============================================================== MODAL */
  let modalCloser = null;

  function openModal(inner, opts) {
    opts = opts || {};
    const root = $('modal-root');
    root.innerHTML = '';
    root.hidden = false;

    const box = h(
      '<div class="modal' + (opts.wide ? ' modal--wide' : '') + '" role="dialog" aria-modal="true"' +
      (opts.label ? ' aria-label="' + esc(opts.label) + '"' : '') + '></div>'
    );
    if (!opts.dismissable) box.classList.add('modal--locked');
    box.appendChild(inner);
    root.appendChild(box);

    D.body.classList.add('modal-open');
    const first = box.querySelector('input, button, select, textarea, [tabindex]');
    if (first) setTimeout(() => first.focus(), 60);

    modalCloser = function () {
      root.innerHTML = '';
      root.hidden = true;
      D.body.classList.remove('modal-open');
      modalCloser = null;
    };
    return box;
  }

  function closeModal() { if (modalCloser) modalCloser(); }

  D.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;

    /* Escape closes the assistant or a dismissable modal. */
    if (window.FocuslyAI && FocuslyAI.isOpen && FocuslyAI.isOpen()) {
      FocuslyAI.close();
      return;
    }
    if (modalCloser) {
      const box = $('modal-root').firstChild;
      if (box && box.classList.contains('modal--locked')) return;
      closeModal();
    }
  });

  /* =============================================================== INTRO */
  /* Drives the rebuilt cinematic opening: aurora + meteors → background
     crossfade → loader count 0→100 → `.is-live` masked wordmark reveal →
     motto rotation → out. Persists `ui.introSeen`, keeps skip + reduced motion. */
  function spawnMeteors(host) {
    if (!host || REDUCED) return;
    const n = (D.defaultView && D.defaultView.innerWidth < 640) ? 7 : 14;
    const frag = D.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const m = D.createElement('span');
      m.className = 'intro-meteor';
      m.style.left = (Math.random() * 100).toFixed(1) + '%';
      m.style.top = (-12 + Math.random() * 64).toFixed(1) + '%';
      m.style.animationDelay = (Math.random() * 6).toFixed(2) + 's';
      m.style.animationDuration = (5 + Math.random() * 4).toFixed(2) + 's';
      m.style.opacity = (0.35 + Math.random() * 0.55).toFixed(2);
      frag.appendChild(m);
    }
    host.appendChild(frag);
  }

  function startSlideCycle(container, startIdx) {
    const slides = Array.prototype.slice.call(container.querySelectorAll('.intro-slide'));
    let idx = startIdx || 0;
    let tick = 0;
    function paintSlide() {
      const s = INTRO_SLIDES[idx % INTRO_SLIDES.length];
      const el = slides[tick % slides.length];
      const other = slides[(tick + 1) % slides.length];
      if (el && other) {
        el.style.backgroundImage = 'url("' + s.file + '")';
        el.classList.add('is-active');
        other.classList.remove('is-active');
        tick++;
      }
      idx++;
    }
    paintSlide();
    const id = setInterval(() => { if (!D.hidden) paintSlide(); }, REDUCED ? 999999 : 2500);
    return { stop: () => clearInterval(id), index: () => idx };
  }

  function playIntro() {
    const overlay = $('intro-overlay');
    if (!overlay) return Promise.resolve();

    const state = st();
    if (state.ui.introSeen && !introReplayRequested) {
      overlay.hidden = true;
      overlay.setAttribute('aria-hidden', 'true');
      return Promise.resolve();
    }

    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.remove('is-done');
    overlay.classList.add('is-live');
    D.body.classList.add('intro-active');

    let resolveFn;
    const done = new Promise(r => { resolveFn = r; });
    const bgCycle = startSlideCycle(overlay, 0);

    const regBg = $('reg-bg-stage');
    if (regBg && !st().user) {
      regBg.hidden = false;
      const firstSlide = regBg.querySelector('.intro-slide');
      if (firstSlide) firstSlide.style.backgroundImage = 'url("' + INTRO_SLIDES[1].file + '")';
    }

    const finish = () => {
      if (introAborted) return;
      introAborted = true;
      bgCycle.stop();
      overlay.classList.add('is-done');
      D.body.classList.remove('intro-active');
      setTimeout(() => {
        overlay.hidden = true;
        overlay.setAttribute('aria-hidden', 'true');
      }, REDUCED ? 0 : 900);
      store().update(s => { s.ui.introSeen = true; });
      resolveFn();
    };

    setTimeout(finish, REDUCED ? 600 : 5000);
    return done;
  }

  let introReplayRequested = false;

  /* ======================================================= REGISTRATION */
  const GOAL_OPTIONS = [
    {
      id: 'dsa', emoji: '⛰️', title: 'DSA with Java',
      desc: '19-phase Java roadmap + the full Striver A2Z sheet, quizzes and a 15-day sprint.'
    },
    {
      id: 'flutter', emoji: '📱', title: 'Flutter Development',
      desc: 'Dart & Flutter roadmap, timestamped video lessons and 8 build projects.'
    }
  ];

  function processPhoto(file, cb) {
    if (!file) return cb({ error: 'Please choose a photo.' });
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      return cb({ error: 'Only JPG, PNG or WebP images are accepted.' });
    }
    if (file.size > 5 * 1024 * 1024) return cb({ error: 'That image is over 5 MB — please pick a smaller one.' });

    const fr = new FileReader();
    fr.onerror = () => cb({ error: 'The file could not be read.' });
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => cb({ error: 'That file could not be decoded as an image.' });
      img.onload = () => {
        try {
          const max = 320;
          let w = img.naturalWidth, hh = img.naturalHeight;
          if (!w || !hh) return cb({ error: 'That image has no dimensions.' });
          if (w > max || hh > max) {
            if (w > hh) { hh = Math.round(hh * max / w); w = max; }
            else { w = Math.round(w * max / hh); hh = max; }
          }
          const c = D.createElement('canvas');
          c.width = w; c.height = hh;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, w, hh);
          let dataUrl = c.toDataURL('image/jpeg', 0.85);
          if (dataUrl.length > 300 * 1024) dataUrl = c.toDataURL('image/jpeg', 0.6);
          cb({ dataUrl: dataUrl });
        } catch (err) {
          cb({ error: 'That image could not be processed.' });
        }
      };
      img.src = String(fr.result);
    };
    fr.readAsDataURL(file);
  }

  function showRegistration(startStep, onDone) {
    const existing = st().user;
    let step = startStep || 1;
    let draft = {
      name: (existing && existing.name) || '',
      email: (existing && existing.email) || '',
      goals: (existing && existing.goals && existing.goals.length) ? existing.goals.slice() : [],
      photoDataUrl: (existing && existing.photoDataUrl) || '',
      consent: false
    };

    const box = h('<div class="reg"></div>');
    openModal(box, { label: 'Register with the AIMERS board', wide: true });

    // Continue motivational photographic background behind registration
    const regBg = $('reg-bg-stage');
    let regBgCycle = null;
    if (regBg) {
      regBg.hidden = false;
      regBgCycle = startSlideCycle(regBg, 1);
    }

    let quoteIdx = 0;
    let quoteTimer = null;
    const cleanupRegStage = () => {
      if (regBgCycle) { regBgCycle.stop(); regBgCycle = null; }
      if (quoteTimer) { clearInterval(quoteTimer); quoteTimer = null; }
      if (regBg) regBg.hidden = true;
    };

    function paint() {
      box.innerHTML =
        '<div class="ac-beams" aria-hidden="true"></div>' +
        '<div class="reg__head">' +
        '<span class="eyebrow">AIMERS — THE BOARD OF DETERMINED MINDS</span>' +
        '<h2 class="reg__title">' + (step === 1 ? 'Welcome, Aimer!' : 'Add your photo') + '</h2>' +
        '<p class="reg-quote" id="reg-quote">' + esc(REG_QUOTES[quoteIdx]) + '</p>' +
        '<div class="reg__steps" aria-hidden="true">' +
        '<span class="' + (step >= 1 ? 'is-on' : '') + '">1</span><i></i>' +
        '<span class="' + (step >= 2 ? 'is-on' : '') + '">2</span>' +
        '</div>' +
        '<p class="muted">Every great journey begins with a single step. Step ' + step + ' of 2 · all fields are required.</p>' +
        '</div>' +
        '<div class="reg__body"></div>' +
        '<div class="reg__foot">' +
        (step === 2 ? '<button class="btn btn--ghost" data-back>Back</button>' : '') +
        '<button class="btn btn--primary ac-moving-border" data-next>' + (step === 1 ? 'Continue →' : 'Begin My Journey →') + '</button>' +
        '</div>' +
        '<p class="reg__error" role="alert"></p>';

      const body = q('.reg__body', box);

      if (step === 1) {
        body.innerHTML =
          '<label class="field"><span class="field__label">Full name *</span>' +
          '<input type="text" id="reg-name" autocomplete="name" maxlength="60" required value="' + esc(draft.name) + '" ' +
          'placeholder="Your full name"></label>' +

          '<label class="field"><span class="field__label">E-mail address *</span>' +
          '<input type="email" id="reg-email" autocomplete="email" required value="' + esc(draft.email) + '" ' +
          'placeholder="you@example.com"></label>' +

          '<fieldset class="field"><legend class="field__label">Your goal(s) *</legend>' +
          '<div class="goal-cards">' +
          GOAL_OPTIONS.map(g =>
            '<label class="goal-card' + (draft.goals.indexOf(g.id) >= 0 ? ' is-on' : '') + '">' +
            '<input type="checkbox" value="' + g.id + '"' + (draft.goals.indexOf(g.id) >= 0 ? ' checked' : '') + '>' +
            '<span class="goal-card__emoji" aria-hidden="true">' + g.emoji + '</span>' +
            '<b>' + g.title + '</b><span>' + g.desc + '</span>' +
            '<span class="goal-card__tick" aria-hidden="true">✓</span>' +
            '</label>').join('') +
          '</div></fieldset>';
      } else {
        body.innerHTML =
          '<div class="photo-drop" id="photo-drop-zone">' +
          '<div class="photo-ring-wrap">' +
          (draft.photoDataUrl
            ? '<img class="avatar avatar--xl" id="reg-preview" src="' + esc(draft.photoDataUrl) + '" alt="Preview of your chosen photo">'
            : '<div class="avatar avatar--xl avatar--placeholder" id="reg-preview" aria-hidden="true">📷</div>') +
          '</div>' +
          '<div class="photo-drop__copy">' +
          '<p class="field__label">Profile photo * (Drag &amp; drop or choose)</p>' +
          '<p class="muted">JPG, PNG or WebP · up to 5 MB. Used as the identity reference for your AI robot avatar.</p>' +
          '<input type="file" id="reg-photo" accept="image/jpeg,image/png,image/webp" hidden>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn--ghost" data-pick>' + (draft.photoDataUrl ? 'Replace photo' : 'Choose photo') + '</button>' +
          (draft.photoDataUrl ? '<button type="button" class="btn btn--mini" data-remove>Remove</button>' : '') +
          '</div>' +
          '</div></div>' +

          '<label class="consent">' +
          '<input type="checkbox" id="reg-consent"' + (draft.consent ? ' checked' : '') + '>' +
          '<span aria-hidden="true"></span>' +
          '<span>I agree to store my name, e-mail, goals and photo on this device. If I later connect Supabase ' +
          'from Profile, this information, my progress and lesson notes will sync to my verified account.</span>' +
          '</label>';
      }

      const err = q('.reg__error', box);

      const dropZone = $('photo-drop-zone', box);
      if (dropZone) {
        ['dragenter', 'dragover'].forEach(ev => dropZone.addEventListener(ev, e => {
          e.preventDefault(); e.stopPropagation(); dropZone.classList.add('is-dragover');
        }));
        ['dragleave', 'drop'].forEach(ev => dropZone.addEventListener(ev, e => {
          e.preventDefault(); e.stopPropagation(); dropZone.classList.remove('is-dragover');
        }));
        dropZone.addEventListener('drop', e => {
          const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
          if (!f) return;
          processPhoto(f, res => {
            if (res.error) { err.textContent = res.error; return; }
            draft.photoDataUrl = res.dataUrl; err.textContent = ''; paint();
          });
        });
      }

      const pick = q('[data-pick]', box);
      if (pick) pick.addEventListener('click', () => $('reg-photo', box).click());
      const fileInput = $('reg-photo', box);
      if (fileInput) fileInput.addEventListener('change', () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        processPhoto(f, res => {
          if (res.error) { err.textContent = res.error; return; }
          draft.photoDataUrl = res.dataUrl;
          err.textContent = '';
          paint();
        });
      });
      const rm = q('[data-remove]', box);
      if (rm) rm.addEventListener('click', () => { draft.photoDataUrl = ''; paint(); });

      $$('.goal-card input', box).forEach(cb => {
        cb.addEventListener('change', () => {
          const v = cb.value;
          const at = draft.goals.indexOf(v);
          if (cb.checked && at < 0) draft.goals.push(v);
          if (!cb.checked && at >= 0) draft.goals.splice(at, 1);
          cb.closest('.goal-card').classList.toggle('is-on', cb.checked);
          err.textContent = '';
        });
      });

      const back = q('[data-back]', box);
      if (back) back.addEventListener('click', () => { step = 1; paint(); });

      q('[data-next]', box).addEventListener('click', () => {
        err.textContent = '';

        if (step === 1) {
          const name = ($('reg-name', box).value || '').trim();
          const email = ($('reg-email', box).value || '').trim();
          if (name.length < 2) { err.textContent = 'Please enter your full name (at least 2 characters).'; $('reg-name', box).focus(); return; }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Please enter a valid e-mail address.'; $('reg-email', box).focus(); return; }
          if (!draft.goals.length) { err.textContent = 'Please choose at least one goal.'; return; }
          draft.name = name;
          draft.email = email;
          step = 2;
          paint();
          return;
        }

        const consent = $('reg-consent', box);
        if (!draft.photoDataUrl) { err.textContent = 'A profile photo is required.'; return; }
        if (!consent || !consent.checked) { err.textContent = 'Please confirm the storage consent before continuing.'; return; }
        draft.consent = true;

        const s = st();
        const existed = !!s.user;
        store().update(s0 => {
          s0.user = {
            id: s0.user && s0.user.id ? s0.user.id : store().makeUserId(draft.email, draft.name),
            name: draft.name,
            email: draft.email,
            goals: draft.goals.slice(),
            photoDataUrl: draft.photoDataUrl,
            createdAt: (s0.user && s0.user.createdAt) || new Date().toISOString()
          };
          s0.ui.challengeChosen = existed ? s0.ui.challengeChosen : false;
        });
        store().recordActivity('registration', existed ? 'Profile updated' : 'Joined the AIMERS board', existed ? 0 : 25);
        cleanupRegStage();
        closeModal();
        if (window.FocuslyEffects) FocuslyEffects.burst();
        FV_toast(existed ? 'Profile updated' : 'Welcome to the board, ' + draft.name.split(' ')[0] + '!', 'ok');
        if (onDone) onDone();
      });
    }

    paint();

    const bgQuoteEl = $('reg-bg-quote', regBg);
    if (bgQuoteEl) bgQuoteEl.textContent = REG_QUOTES[quoteIdx];

    if (!REDUCED) {
      quoteTimer = setInterval(() => {
        if (D.hidden) return;
        const qEl = $('reg-quote', box);
        const bgQ = $('reg-bg-quote', regBg);
        if (qEl) qEl.classList.add('is-fading');
        if (bgQ) bgQ.classList.add('is-fading');
        setTimeout(() => {
          quoteIdx = (quoteIdx + 1) % REG_QUOTES.length;
          const qEl2 = $('reg-quote', box);
          const bgQ2 = $('reg-bg-quote', regBg);
          if (qEl2) {
            qEl2.textContent = REG_QUOTES[quoteIdx];
            qEl2.classList.remove('is-fading');
          }
          if (bgQ2) {
            bgQ2.textContent = REG_QUOTES[quoteIdx];
            bgQ2.classList.remove('is-fading');
          }
        }, 240);
      }, 1150);
    }
  }

  function FV_toast(msg, type) {
    if (window.FocuslyViews) window.FocuslyViews.toast(msg, type);
  }

  /* ============================================================== WELCOME */
  function showWelcome() {
    const s = st();
    const box = h(
      '<div class="welcome">' +
      '<div class="brain-mark" aria-hidden="true">' +
      '<svg viewBox="0 0 64 64" class="brain-svg" focusable="false">' +
      '<path class="brain-hemisphere" d="M31 12c-4.4 0-8 3-9 7-3.6.9-6.3 4.1-6.3 8 0 1.6.5 3.1 1.4 4.3-1.6 1.5-2.6 3.6-2.6 6 0 4.4 3.6 8 8 8 .6 2.6 2.9 4.6 5.7 4.9V54h3.4v-4.2c1-.2 1.9-.6 2.7-1.2V54H39v-6.4c2.6-1.6 4.2-4.5 4.2-7.7 0-1.4-.3-2.7-.9-3.9 1.3-1.4 2.1-3.3 2.1-5.4 0-3.3-2.1-6.1-5.1-7.2-.7-3.6-3.9-6.3-7.8-6.3-1 0-2 .2-2.9.5-.6-.4-1.3-.6-2-.6z"/>' +
      '<path class="brain-fold" d="M32 16v34M32 24c-2.6 1-4.4 3.4-4.6 6.2M32 33c2.4.9 4 3.1 4.2 5.7M23.6 27.6c1.9.4 3.4 1.8 4 3.6M40.4 30.4c-1.8.5-3.1 2-3.5 3.8"/>' +
      '<circle class="brain-node" cx="24" cy="40" r="2"/><circle class="brain-node" cx="41" cy="24" r="2"/>' +
      '<circle class="brain-node" cx="32" cy="49" r="2"/></svg></div>' +
      '<h2 class="welcome__title">Welcome, ' + esc((s.user && s.user.name) || 'climber') + '.</h2>' +
      '<p class="welcome__sub">Your goals are set. The mountain is waiting — take your first two steps and ' +
      'Focusly will hand you your opening challenge.</p>' +
      '<button class="btn btn--primary" data-begin>Step onto the trail</button>' +
      '</div>'
    );
    openModal(box, { label: 'Welcome', dismissable: false });
    box.querySelector('[data-begin]').addEventListener('click', () => {
      closeModal();
      go('home', {});
      setTimeout(startFirstClimb, 700);
    });
  }

  /* ============================================================ CHALLENGE */
  function showChallenge() {
    const s = st();
    const g = window.FOCUSLY_GAMIFICATION;
    const goals = (s.user && s.user.goals) || [];
    const labels = { dsa: 'DSA with Java', flutter: 'Flutter App Development' };
    const box = h('<div class="challenge challenge--tracks"><div class="ac-beams" aria-hidden="true"></div><span class="eyebrow">YOUR JOURNEY STARTS HERE</span>' +
      '<h2>Choose Your Challenge</h2><p class="muted">Your journey. Your goals. Your progress.</p>' +
      '<div class="challenge-track-grid">' + goals.map(track => {
        const stats = g.roadmapStats(s, track);
        return '<article class="challenge-track-card ac-spotlight ac-tilt ac-moving-border challenge-track-card--' + esc(track) + '">' +
          '<span class="challenge-track-card__icon" aria-hidden="true">' + (track === 'dsa' ? '⌘' : '▣') + '</span>' +
          '<h3>' + labels[track] + '</h3><p>' + stats.done + ' of ' + stats.topics + ' topics complete</p>' +
          '<div class="progress"><span style="width:' + stats.pct + '%"></span></div>' +
          '<button class="btn btn--primary" data-go="' + esc(track) + '">Continue →</button></article>';
      }).join('') + '</div></div>');
    openModal(box, { label: 'Choose your challenge', wide: true, dismissable: true });
    box.addEventListener('click', e => {
      const button = e.target.closest('[data-go]');
      if (!button) return;
      const track = button.getAttribute('data-go');
      store().update(s0 => { s0.ui.challengeChosen = true; s0.ui.currentTrack = track; });
      closeModal();
      go(track, {});
    });
  }

  /* ============================================================= MOUNTAIN */
  function mountMountain() {
    if (window.FocuslyBackgrounds && FocuslyBackgrounds.unmount) {
      FocuslyBackgrounds.unmount();
    }
    const main = $('main-content');
    const s = st();
    const goals = (s.user && s.user.goals) || ['dsa'];

    main.innerHTML =
      '<section class="mountain" aria-label="Focusly mountain">' +
      '<canvas id="scene-canvas" class="scene-canvas" aria-hidden="true"></canvas>' +
      '<div class="mountain__hud">' +
      '<div class="mountain__intro">' +
      '<p class="eyebrow">THE ASCENT</p>' +
      '<h1 class="mountain__title">' + esc((s.user && s.user.name) || 'Welcome') + ', your mountain is ready.</h1>' +
      '<p class="mountain__sub">Every topic you complete moves the climber higher. ' +
      'The sky reflects your real local time and tonight\'s real moon phase.</p>' +
      '<div class="mountain__actions">' +
      '<button class="btn btn--primary" data-go="dashboard">Open dashboard</button>' +
      (goals.indexOf('dsa') >= 0 ? '<button class="btn btn--ghost" data-go="dsa">Start DSA</button>' : '') +
      (goals.indexOf('flutter') >= 0 ? '<button class="btn btn--ghost" data-go="flutter">Start Flutter</button>' : '') +
      '</div></div>' +
      '<div class="mountain__meta">' +
      '<span class="pill" id="scene-env">…</span>' +
      '<span class="pill pill--streak">🔥 ' + (s.gamification.streak.current || 0) + '</span>' +
      '<span class="pill">⚡ ' + s.gamification.xp + ' XP</span>' +
      '</div>' +
      '</div>' +
      '<p class="mountain__fallback" id="scene-fallback" hidden></p>' +
      '</section>';

    main.querySelector('.mountain').addEventListener('click', e => {
      const b = e.target.closest('[data-go]');
      if (b) go(b.getAttribute('data-go'), {});
    });

    const canvas = $('scene-canvas');
    let ok = false;

    if (window.Focusly3D && canvas) {
      try {
        ok = Focusly3D.init(canvas, {
          user: s.user ? Object.assign({}, s.user, { avatarDataUrl: s.user.photoDataUrl }) : { name: 'Climber' },
          progress: overallProgress(s),
          reducedMotion: REDUCED,
          onWebGLFallback: reason => showSceneFallback(reason),
          onIntroClimbDone: () => { firstClimbDone = true; onFirstClimbDone(); }
        });
      } catch (err) {
        console.warn('[Focusly] 3D init failed', err);
        ok = false;
      }
    }

    if (!ok) showSceneFallback(window.Focusly3D ? 'WebGL unavailable' : '3D module not loaded');
    else {
      mountainAlive = true;
      try {
        const info = Focusly3D.getEnvironmentInfo && Focusly3D.getEnvironmentInfo();
        if (info) {
          sceneEnvChip = $('scene-env');
          if (sceneEnvChip) {
            sceneEnvChip.textContent = labelForEnv(info);
            sceneEnvChip.title = 'Local time of day and real moon phase';
          }
        }
      } catch (e) { /* non-fatal */ }
    }
  }

  function labelForEnv(info) {
    const tod = { morning: '🌅 Morning', afternoon: '☀️ Afternoon', evening: '🌆 Evening', night: '🌙 Night' }[info.timeOfDay] || info.timeOfDay;
    return tod + (info.moonName ? ' · ' + info.moonName : '');
  }

  function showSceneFallback(reason) {
    const fb = $('scene-fallback');
    if (!fb) return;
    mountainAlive = false;
    fb.hidden = false;
    fb.innerHTML = '<b>The 3D mountain is not available here.</b> ' + esc(reason) +
      '. Everything else — roadmaps, sheet, quizzes and your certificate — works normally.';
    const canvas = $('scene-canvas');
    if (canvas) canvas.style.display = 'none';
    D.body.classList.add('no-scene');
  }

  function overallProgress(s) {
    const g = window.FOCUSLY_GAMIFICATION;
    const goals = (s.user && s.user.goals) || ['dsa'];
    let best = 0;
    goals.forEach(t => { best = Math.max(best, g.roadmapStats(s, t).pct); });
    return best / 100;
  }

  function startFirstClimb() {
    if (climbInProgress || firstClimbDone) return;
    if (st().ui.firstClimbDone) { firstClimbDone = true; return; }
    if (!mountainAlive || !window.Focusly3D || !Focusly3D.playIntroClimb) {
      const fb = $('scene-fallback');
      if (fb && !st().ui.firstClimbDone) {
        fb.insertAdjacentHTML('beforeend', '<div class="mountain-fallback-steps" aria-label="Your first two steps up the mountain">' +
          '<span class="mountain-fallback-steps__trail">TRAILHEAD</span><span class="mountain-fallback-steps__step">01</span>' +
          '<span class="mountain-fallback-steps__step">02</span><span class="mountain-fallback-steps__summit">CHECKPOINT</span></div>');
        const steps = $$('.mountain-fallback-steps__step', fb);
        steps.forEach((el, i) => setTimeout(() => el.classList.add('is-reached'), REDUCED ? 0 : 420 + i * 430));
      }
      climbInProgress = true;
      setTimeout(() => { climbInProgress = false; onFirstClimbDone(); }, REDUCED ? 50 : 1450);
      return;
    }
    climbInProgress = true;
    try { Focusly3D.playIntroClimb(() => { climbInProgress = false; onFirstClimbDone(); }); }
    catch (e) { console.warn(e); climbInProgress = false; onFirstClimbDone(); }
  }

  function onFirstClimbDone() {
    if (firstClimbDone && st().ui.firstClimbDone) return;
    firstClimbDone = true;
    store().update(s => { s.ui.firstClimbDone = true; });
    if (!st().ui.challengeChosen) {
      FV_toast('Every summit begins with the first step.', 'ok');
      setTimeout(() => { if (!st().ui.challengeChosen) showChallenge(); }, 850);
    }
  }

  function destroyMountain() {
    D.body.classList.remove('no-scene');
    if (!mountainAlive && !climbInProgress) return;
    if (window.Focusly3D && Focusly3D.destroy) {
      try { Focusly3D.destroy(); } catch (e) { console.warn(e); }
    }
    mountainAlive = false;
    climbInProgress = false;
    firstClimbDone = false;
    sceneEnvChip = null;
  }

  /* =============================================================== ROUTER */
  function go(name, params) {
    params = params || {};
    const valid = ['home', 'dashboard', 'dsa', 'flutter', 'certificate', 'profile'];
    if (valid.indexOf(name) < 0) name = 'dashboard';
    if (name === 'dsa' || name === 'flutter') {
      const user = st().user;
      if (!user) name = 'dashboard';
      else if (!user.goals || user.goals.indexOf(name) < 0) name = user.goals[0] || 'dashboard';
      if (name === 'dsa' || name === 'flutter') store().update(s => { s.ui.currentTrack = name; });
    }

    if (route.name === 'home') destroyMountain();
    route = { name: name, params: params };

    paint();

    const bgQuoteEl = $('reg-bg-quote', regBg);
    if (bgQuoteEl) bgQuoteEl.textContent = REG_QUOTES[quoteIdx];

    if (!REDUCED) {
      quoteTimer = setInterval(() => {
        if (D.hidden) return;
        const qEl = $('reg-quote', box);
        const bgQ = $('reg-bg-quote', regBg);
        if (qEl) qEl.classList.add('is-fading');
        if (bgQ) bgQ.classList.add('is-fading');
        setTimeout(() => {
          quoteIdx = (quoteIdx + 1) % REG_QUOTES.length;
          const qEl2 = $('reg-quote', box);
          const bgQ2 = $('reg-bg-quote', regBg);
          if (qEl2) {
            qEl2.textContent = REG_QUOTES[quoteIdx];
            qEl2.classList.remove('is-fading');
          }
          if (bgQ2) {
            bgQ2.textContent = REG_QUOTES[quoteIdx];
            bgQ2.classList.remove('is-fading');
          }
        }, 240);
      }, 1150);
    }
  }

  function paint() {
    const main = $('main-content');
    const s = st();

    if (route.name === 'dsa' || route.name === 'flutter') {
      D.body.setAttribute('data-track', route.name);
    } else {
      D.body.removeAttribute('data-track');
    }

    if (route.name === 'home') {
      mountMountain();
    } else {
      destroyMountain();
      const viewName = route.name === 'certificate' ? 'certificate'
        : route.name === 'profile' ? 'profile'
          : (route.name === 'dsa' || route.name === 'flutter') ? 'course' : 'dashboard';
      const params = viewName === 'course'
        ? { track: route.name, tab: route.params.tab }
        : route.params;

      let node;
      const focusKey = focusKeyOf(D.activeElement);
      try {
        node = window.FocuslyViews.render(viewName, params);
      } catch (err) {
        console.error('[Focusly] view render failed', err);
        node = h('<section class="view"><div class="empty"><p><b>Something went wrong rendering this view.</b></p>' +
          '<span>' + esc(err && err.message) + '</span></div></section>');
      }
      main.innerHTML = '';
      main.appendChild(node);
      main.scrollTop = 0;
      if (focusKey) {
        const again = main.querySelector(focusKey);
        if (again) again.focus({ preventScroll: true });
      }
    }

    if (window.FocuslyAI) {
      FocuslyAI.setContext({
        route: route.name,
        track: route.name === 'dsa' || route.name === 'flutter' ? route.name : null,
        tab: route.params.tab || null,
        detail: route.name === 'home' ? 'View: the 3D mountain' : 'View: ' + route.name
      });
    }

    if (window.FocuslyEffects && FocuslyEffects.textGenerate) {
      FocuslyEffects.textGenerate(main);
    }

    syncTopbar();
    updateTitle();

    if (route.name === 'home' && !st().ui.firstClimbDone) {
      setTimeout(startFirstClimb, 900);
    }
  }

  const TITLES = {
    home: 'Mountain', dashboard: 'Dashboard', dsa: 'DSA with Java',
    flutter: 'Flutter Development', certificate: 'Certificate', profile: 'Profile'
  };

  function updateTitle() {
    document.title = 'Focusly — ' + (TITLES[route.name] || 'Learn');
  }

  function syncTopbar() {
    const s = st();
    const top = $('topbar');
    if (!top) return;
    top.hidden = false;

    const nav = $('primary-nav');
    if (nav) {
      const labels = { dsa: 'DSA with Java', flutter: 'Flutter' };
      nav.innerHTML = ((s.user && s.user.goals) || []).map(track =>
        '<button type="button" class="pill-btn" data-route="' + esc(track) + '">' + labels[track] + '</button>'
      ).join('');
    }

    $$('.pill-btn', top).forEach(b => {
      const r = b.getAttribute('data-route');
      const active = r === route.name || (r === 'home' && route.name === 'home');
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-current', active ? 'page' : 'false');
    });

    const chip = $('nav-profile');
    const img = $('topbar-avatar');
    const nm = $('topbar-name');
    if (s.user) {
      if (img) {
        if (s.user.photoDataUrl) { img.src = s.user.photoDataUrl; img.hidden = false; }
        else img.hidden = true;
      }
      if (nm) nm.textContent = s.user.name || '';
      if (chip) chip.title = 'Profile & settings — ' + (s.user.name || '');
    } else {
      if (img) img.hidden = true;
      if (nm) nm.textContent = 'Register';
    }
  }

  /* ================================================================ TIMER */
  const TIMER_MODES = [25, 50, 15];
  let timer = { mode: 0, remaining: 25 * 60, running: false, handle: null };

  function paintTimer() {
    const disp = $('timer-display');
    if (!disp) return;
    const m = Math.floor(timer.remaining / 60);
    const sec = timer.remaining % 60;
    disp.textContent = String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
    disp.setAttribute('aria-label', 'Focus timer, ' + m + ' minutes ' + sec + ' seconds remaining');
    const dot = $('timer-dot');
    if (dot) dot.classList.toggle('is-running', timer.running);
    const btn = $('timer-toggle');
    if (btn) {
      btn.textContent = timer.running ? '❚❚' : '▶';
      btn.setAttribute('aria-label', timer.running ? 'Pause timer' : 'Start timer');
    }
    const mode = $('timer-mode');
    if (mode) mode.textContent = TIMER_MODES[timer.mode] + 'm';
    const base = 'Focusly — ' + (TITLES[route.name] || 'Learn');
    D.title = timer.running ? '(' + disp.textContent + ') ' + base : base;
  }

  function initTimer() {
    const startBtn = $('timer-toggle');
    const modeBtn = $('timer-mode');
    const resetBtn = $('timer-reset');

    function tick() {
      if (!timer.running) return;
      timer.remaining--;
      if (timer.remaining <= 0) {
        timer.remaining = TIMER_MODES[timer.mode] * 60;
        timer.running = false;
        clearInterval(timer.handle);
        timer.handle = null;
        FV_toast('Focus block finished — take a breath.', 'ok');
        try {
          window.FocuslyStore.recordActivity('focus', 'Completed a ' + TIMER_MODES[timer.mode] + 'm focus block', 10);
        } catch (e) { /* non-fatal */ }
        if (window.FocuslyViews) FocuslyViews.emit('refresh');
      }
      paintTimer();
    }

    startBtn && startBtn.addEventListener('click', () => {
      timer.running = !timer.running;
      if (timer.running) {
        timer.handle = setInterval(tick, 1000);
        FV_toast('Focus mode on — ' + TIMER_MODES[timer.mode] + ' minutes.', 'ok');
      } else {
        clearInterval(timer.handle);
        timer.handle = null;
      }
      paintTimer();
    });

    modeBtn && modeBtn.addEventListener('click', () => {
      timer.mode = (timer.mode + 1) % TIMER_MODES.length;
      timer.remaining = TIMER_MODES[timer.mode] * 60;
      if (timer.running) { clearInterval(timer.handle); timer.handle = setInterval(tick, 1000); }
      paintTimer();
    });

    resetBtn && resetBtn.addEventListener('click', () => {
      timer.running = false;
      clearInterval(timer.handle);
      timer.handle = null;
      timer.remaining = TIMER_MODES[timer.mode] * 60;
      paintTimer();
    });

    paintTimer();
  }

  /* ================================================================== AI */
  function initAI() {
    if (!window.FocuslyAI) return;
    FocuslyAI.init();
    const fab = $('ai-fab');
    if (fab) fab.hidden = false;
  }

  /* ============================================================== EVENTS */
  function bindApp() {
    if (window.FocuslyViews) {
      FocuslyViews.on('route', (name, params) => go(name, params || {}));
      FocuslyViews.on('refresh', () => {
        if (route.name !== 'home') paint();
      });
      FocuslyViews.on('edit-registration', opts => {
        showRegistration((opts && opts.step) || 1, () => paint());
      });
    }

    const nav = $('topbar');
    nav && nav.addEventListener('click', e => {
      const b = e.target.closest('.pill-btn[data-route]');
      if (b) {
        const r = b.getAttribute('data-route');
        go(r === 'dsa' || r === 'flutter' ? r : r, {});
        return;
      }
      if (e.target.closest('#nav-home')) { go('home', {}); return; }
      if (e.target.closest('#nav-profile')) { go('profile', {}); }
    });

    D.addEventListener('visibilitychange', () => {
      if (D.hidden && timer.running) {
        clearInterval(timer.handle);
        timer.handle = null;
        timer.running = false;
        paintTimer();
      }
    });

    /* honest note: 3D module load failure is surfaced, not hidden */
    D.addEventListener('error', e => {
      if (e.target && e.target.tagName === 'SCRIPT' && /scene3d|roadmap|quizzes/.test(e.target.src || '')) {
        console.warn('[Focusly] A module failed to load:', e.target.src);
      }
    }, true);
  }

  /* ================================================================= BOOT */
  async function boot() {
    bindApp();
    initTimer();
    initAI();

    const s = st();

    await playIntro();

    if (!s.user) {
      // Keep the mountain out of the first-run flow until registration succeeds.
      setTimeout(() => showRegistration(1, onRegistered), 80);
    } else if (!s.ui.firstClimbDone) {
      go('home', {});
    } else if (!s.ui.challengeChosen) {
      go('home', {});
      setTimeout(showChallenge, 500);
    } else {
      const remembered = s.ui.currentTrack;
      go(remembered && s.user.goals.indexOf(remembered) >= 0 ? remembered : 'dashboard', {});
    }
  }

  function onRegistered() {
    if (!st().ui.firstClimbDone) {
      go('home', {});
      setTimeout(startFirstClimb, 700);
    } else {
      go('dashboard', {});
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* small public surface for debugging / console */
  window.FocuslyApp = { go: go, replayIntro: () => { introReplayRequested = true; introAborted = false; playIntro(); }, route: () => route };
})();
