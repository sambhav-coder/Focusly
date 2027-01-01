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
    { file: 'assets/quotes/quote-1.jpg', pos: 'center 48%' },
    { file: 'assets/quotes/quote-2.jpg', pos: 'center 48%' },
    { file: 'assets/quotes/quote-3.jpg', pos: 'center 24%' },
    { file: 'assets/quotes/quote-4.jpg', pos: 'center 42%' },
    { file: 'assets/quotes/quote-5.jpg', pos: 'center 48%' }
  ];

  // Preload quote wallpapers to avoid crossfade flicker
  INTRO_SLIDES.forEach(s => { const im = new Image(); im.src = s.file; });

  let route = { name: 'home', params: {} };
  let introAborted = false;
  let loggingOut = false;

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
        if (s.pos) el.style.backgroundPosition = s.pos;
        el.classList.add('is-active');
        other.classList.remove('is-active');
        tick++;
      }
      idx++;
    }
    paintSlide();
    const id = setInterval(() => { if (!D.hidden) paintSlide(); }, REDUCED ? 999999 : 2200);
    return { stop: () => clearInterval(id), index: () => idx };
  }

  let sharedBgCycle = null;

  function ensureSharedBg() {
    const stage = $('reg-bg-stage');
    if (!stage) return null;
    stage.hidden = false;
    if (!sharedBgCycle) {
      sharedBgCycle = startSlideCycle(stage, 0);
    }
    return stage;
  }

  function stopSharedBg() {
    if (sharedBgCycle) {
      sharedBgCycle.stop();
      sharedBgCycle = null;
    }
    const stage = $('reg-bg-stage');
    if (stage) stage.hidden = true;
  }

  async function playIntro(durationMs) {
    const overlay = $('intro-overlay');
    if (!overlay) return;

    // Wait for Yellowtail script font to be 100% loaded before showing intro (prevents any font swap)
    if (D.fonts) {
      await Promise.race([
        Promise.all([D.fonts.ready, D.fonts.load('400 72px "Yellowtail"')]),
        sleep(1200)
      ]);
    }

    ensureSharedBg();

    introAborted = false;
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.remove('is-done');
    overlay.classList.add('is-live');
    D.body.classList.add('intro-active');

    // Character-by-character typing animation for "Focusly"
    const typedEl = $('intro-typed');
    const word = 'Focusly';
    let typeTimer = null;
    if (typedEl) {
      if (REDUCED) {
        typedEl.textContent = word;
      } else {
        typedEl.textContent = '';
        let ci = 0;
        typeTimer = setInterval(() => {
          if (introAborted) { clearInterval(typeTimer); return; }
          ci++;
          typedEl.textContent = word.slice(0, ci);
          if (ci >= word.length) clearInterval(typeTimer);
        }, 135);
      }
    }

    let resolveFn;
    const done = new Promise(r => { resolveFn = r; });

    const finish = () => {
      if (introAborted) return;
      introAborted = true;
      if (typeTimer) clearInterval(typeTimer);
      overlay.classList.add('is-done');
      D.body.classList.remove('intro-active');
      setTimeout(() => {
        overlay.hidden = true;
        overlay.setAttribute('aria-hidden', 'true');
      }, REDUCED ? 0 : 650);
      store().update(s => { s.ui.introSeen = true; });
      resolveFn();
    };

    const waitMs = REDUCED ? 600 : (typeof durationMs === 'number' ? durationMs : 5000);
    setTimeout(finish, waitMs);
    return done;
  }

  let introReplayRequested = false;

  /* =============================================== WELCOME / AUTH FLOW */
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

  function setPath(path, replace) {
    try {
      if (window.location.protocol === 'file:') return;
      if (window.location.pathname === path) return;
      if (replace) window.history.replaceState({}, '', path);
      else window.history.pushState({}, '', path);
    } catch (_) {}
  }

  async function completeAuthSession(session, fallbackMeta) {
    if (!session || !session.user) return;
    const authUser = session.user;
    const email = authUser.email || '';

    if (window.FocuslyCloud && window.FocuslyCloud.ensureInitialRecords) {
      await window.FocuslyCloud.ensureInitialRecords(session, fallbackMeta);
    }

    let cloudProfile = null;
    if (window.FocuslyCloud && window.FocuslyCloud.fetchProfile) {
      cloudProfile = await window.FocuslyCloud.fetchProfile();
    }

    if (cloudProfile && cloudProfile.email) {
      store().update(s0 => {
        s0.user = {
          id: authUser.id,
          name: cloudProfile.name || (fallbackMeta && fallbackMeta.fullName) || email.split('@')[0],
          email: cloudProfile.email,
          goals: Array.isArray(cloudProfile.goals) && cloudProfile.goals.length ? cloudProfile.goals : ['dsa'],
          photoDataUrl: cloudProfile.avatarUrl || cloudProfile.photoDataUrl || '',
          avatarUrl: cloudProfile.avatarUrl || cloudProfile.photoDataUrl || '',
          avatarPath: cloudProfile.avatarPath || '',
          bio: cloudProfile.bio || '',
          publicSlug: cloudProfile.publicSlug || '',
          isPublic: Boolean(cloudProfile.isPublic),
          showAvatarPublic: cloudProfile.showAvatarPublic !== false,
          showCoursesPublic: cloudProfile.showCoursesPublic !== false,
          showBadgesPublic: cloudProfile.showBadgesPublic !== false,
          createdAt: cloudProfile.createdAt || authUser.created_at || new Date().toISOString()
        };
        if (cloudProfile.progress) s0.progress = { ...s0.progress, ...cloudProfile.progress };
        if (cloudProfile.gamification) s0.gamification = { ...s0.gamification, ...cloudProfile.gamification };
        if (cloudProfile.certificates) s0.certificates = cloudProfile.certificates;
        if (cloudProfile.ui) s0.ui = { ...s0.ui, ...cloudProfile.ui };
        s0.persistence = 'cloud';
      });
    } else {
      const meta = authUser.user_metadata || {};
      const name = (fallbackMeta && fallbackMeta.fullName) || meta.full_name || email.split('@')[0];
      const goals = (fallbackMeta && fallbackMeta.goals) || (Array.isArray(meta.goals) && meta.goals.length ? meta.goals : ['dsa']);
      store().update(s0 => {
        s0.user = {
          id: authUser.id,
          name: name,
          email: email,
          goals: goals.slice(),
          photoDataUrl: '',
          createdAt: authUser.created_at || new Date().toISOString()
        };
        s0.persistence = 'cloud';
      });
      store().recordActivity('registration', 'Joined Focusly', 25);
      await store().syncProfile();
    }

    stopSharedBg();
    closeModal();
    if (window.FocuslyEffects) FocuslyEffects.burst();
    FV_toast('Welcome, ' + (st().user.name || 'Aimer').split(' ')[0] + '!', 'ok');
    onRegistered();
  }

  function showWelcomeAuth(skipPush) {
    if (!skipPush) setPath('/welcome');
    ensureSharedBg();
    const box = h('<div class="reg auth-welcome"></div>');
    openModal(box, { label: 'Welcome to Focusly', wide: false, dismissable: false });

    box.innerHTML =
      '<div class="reg__head">' +
      '<span class="eyebrow">FOCUSLY</span>' +
      '<h2 class="reg__title"><span id="welcome-typed"></span><span class="typing-cursor" aria-hidden="true"></span></h2>' +
      '<p class="muted">Train Your Mind. Conquer Your Goals.</p>' +
      '</div>' +
      '<div class="auth-choice-grid">' +
      '<button type="button" class="goal-card auth-choice-card" data-auth="login">' +
      '<span class="goal-card__emoji" aria-hidden="true">🔑</span>' +
      '<b>LOGIN</b>' +
      '<span>For existing users who already have a Focusly account.</span>' +
      '</button>' +
      '<button type="button" class="goal-card auth-choice-card" data-auth="signup">' +
      '<span class="goal-card__emoji" aria-hidden="true">🚀</span>' +
      '<b>SIGN UP</b>' +
      '<span>For new users who want to create a Focusly account.</span>' +
      '</button>' +
      '</div>';

    const typedEl = $('welcome-typed', box);
    const word = 'Welcome';
    if (typedEl) {
      if (REDUCED) {
        typedEl.textContent = word;
      } else {
        let i = 0;
        const wt = setInterval(() => {
          if (!D.body.contains(box)) { clearInterval(wt); return; }
          i++;
          typedEl.textContent = word.slice(0, i);
          if (i >= word.length) clearInterval(wt);
        }, 110);
      }
    }

    q('[data-auth="login"]', box).addEventListener('click', () => showLogin());
    q('[data-auth="signup"]', box).addEventListener('click', () => showSignUp());
  }

  function showSignUp(skipPush) {
    if (!skipPush) setPath('/signup');
    ensureSharedBg();
    const draft = { goals: [] };
    const box = h('<div class="reg"></div>');
    openModal(box, { label: 'Sign Up for Focusly', wide: false, dismissable: false });

    box.innerHTML =
      '<div class="reg__head">' +
      '<span class="eyebrow">SIGN UP · NEW AIMER</span>' +
      '<h2 class="reg__title">Create your account</h2>' +
      '<p class="muted">Enter your details and choose your learning goal.</p>' +
      '</div>' +
      '<div class="reg__body">' +
      '<label class="field"><span class="field__label">Full Name *</span>' +
      '<input type="text" id="su-name" autocomplete="name" maxlength="60" required placeholder="Your full name"></label>' +
      '<label class="field"><span class="field__label">Email *</span>' +
      '<input type="email" id="su-email" autocomplete="email" required placeholder="you@example.com"></label>' +
      '<div class="auth-pw-grid">' +
      '<label class="field"><span class="field__label">Password *</span>' +
      '<input type="password" id="su-password" autocomplete="new-password" minlength="6" required placeholder="Min 6 chars"></label>' +
      '<label class="field"><span class="field__label">Confirm Password *</span>' +
      '<input type="password" id="su-confirm" autocomplete="new-password" minlength="6" required placeholder="Repeat password"></label>' +
      '</div>' +
      '<fieldset class="field"><legend class="field__label">Learning Goal *</legend>' +
      '<div class="goal-cards">' +
      GOAL_OPTIONS.map(g =>
        '<label class="goal-card">' +
        '<input type="checkbox" value="' + g.id + '">' +
        '<span class="goal-card__emoji" aria-hidden="true">' + g.emoji + '</span>' +
        '<b>' + g.title + '</b><span>' + g.desc + '</span>' +
        '<span class="goal-card__tick" aria-hidden="true">✓</span>' +
        '</label>').join('') +
      '</div></fieldset>' +
      '</div>' +
      '<div class="reg__foot">' +
      '<button type="button" class="btn btn--ghost" data-back>Back</button>' +
      '<button type="button" class="btn btn--primary" data-submit>Create Account →</button>' +
      '</div>' +
      '<p class="reg__error" role="alert"></p>';

    const err = q('.reg__error', box);
    $$('.goal-card input', box).forEach(cb => {
      cb.addEventListener('change', () => {
        const at = draft.goals.indexOf(cb.value);
        if (cb.checked && at < 0) draft.goals.push(cb.value);
        if (!cb.checked && at >= 0) draft.goals.splice(at, 1);
        cb.closest('.goal-card').classList.toggle('is-on', cb.checked);
        err.textContent = '';
      });
    });

    q('[data-back]', box).addEventListener('click', () => showWelcomeAuth());

    const submitBtn = q('[data-submit]', box);
    submitBtn.addEventListener('click', async () => {
      err.textContent = '';
      const fullName = ($('su-name', box).value || '').trim();
      const email = ($('su-email', box).value || '').trim();
      const password = $('su-password', box).value || '';
      const confirm = $('su-confirm', box).value || '';

      if (fullName.length < 2) { err.textContent = 'Please enter your full name (at least 2 characters).'; $('su-name', box).focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Please enter a valid email address.'; $('su-email', box).focus(); return; }
      if (password.length < 6) { err.textContent = 'Password must be at least 6 characters.'; $('su-password', box).focus(); return; }
      if (password !== confirm) { err.textContent = 'Passwords do not match.'; $('su-confirm', box).focus(); return; }
      if (!draft.goals.length) { err.textContent = 'Please select at least one learning goal.'; return; }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating account…';
      const res = await window.FocuslyCloud.signUp({ fullName, email, password, goals: draft.goals.slice() });
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account →';

      if (!res.ok) {
        err.textContent = res.reason || 'Could not create account.';
        return;
      }

      if (res.needsConfirmation) {
        box.innerHTML =
          '<div class="reg__head">' +
          '<span class="eyebrow">CONFIRM YOUR EMAIL</span>' +
          '<h2 class="reg__title">Check your inbox</h2>' +
          '<p class="muted">Your Focusly account for <strong>' + esc(email) + '</strong> was created. Open the confirmation link in your email, then log in.</p>' +
          '</div>' +
          '<div class="reg__foot">' +
          '<button type="button" class="btn btn--ghost" id="su-resend">Resend Confirmation</button>' +
          '<button type="button" class="btn btn--primary" data-go-login>Go to Login →</button>' +
          '</div>' +
          '<p class="reg__error" id="su-resend-msg" role="status"></p>';
        q('[data-go-login]', box).addEventListener('click', () => showLogin());
        q('#su-resend', box).addEventListener('click', async () => {
          const btn = q('#su-resend', box);
          const msgEl = q('#su-resend-msg', box);
          btn.disabled = true;
          btn.textContent = 'Sending…';
          const r2 = await window.FocuslyCloud.resendConfirmation(email);
          btn.disabled = false;
          btn.textContent = 'Resend Confirmation';
          if (msgEl) {
            msgEl.style.color = r2.ok ? '#86EFAC' : '';
            msgEl.textContent = r2.ok ? ('Confirmation email resent to ' + email + '.') : (r2.reason || 'Could not resend.');
          }
        });
        return;
      }

      await completeAuthSession(res.session, { fullName, goals: draft.goals.slice() });
    });
  }

  function showLogin(skipPush) {
    if (!skipPush) setPath('/login');
    ensureSharedBg();
    const box = h('<div class="reg"></div>');
    openModal(box, { label: 'Login to Focusly', wide: false, dismissable: false });

    box.innerHTML =
      '<div class="reg__head">' +
      '<span class="eyebrow">LOGIN · RETURNING AIMER</span>' +
      '<h2 class="reg__title">Welcome back</h2>' +
      '<p class="muted">Sign in with your registered email and password.</p>' +
      '</div>' +
      '<div class="reg__body">' +
      '<label class="field"><span class="field__label">Email *</span>' +
      '<input type="email" id="li-email" autocomplete="email" required placeholder="you@example.com"></label>' +
      '<label class="field"><span class="field__label">Password *</span>' +
      '<input type="password" id="li-password" autocomplete="current-password" required placeholder="Your password"></label>' +
      '<div class="auth-forgot-row"><button type="button" class="auth-link-btn" id="li-forgot">Forgot Password?</button></div>' +
      '</div>' +
      '<div class="reg__foot">' +
      '<button type="button" class="btn btn--ghost" data-back>Back</button>' +
      '<button type="button" class="btn btn--ghost" id="li-resend" hidden>Resend Confirmation</button>' +
      '<button type="button" class="btn btn--primary" data-submit>Log In →</button>' +
      '</div>' +
      '<p class="reg__error" role="alert"></p>';

    const err = q('.reg__error', box);
    const resendBtn = q('#li-resend', box);
    q('[data-back]', box).addEventListener('click', () => showWelcomeAuth());
    q('#li-forgot', box).addEventListener('click', () => showForgotPassword());

    if (resendBtn) {
      resendBtn.addEventListener('click', async () => {
        const email = ($('li-email', box).value || '').trim();
        resendBtn.disabled = true;
        resendBtn.textContent = 'Sending…';
        const r2 = await window.FocuslyCloud.resendConfirmation(email);
        resendBtn.disabled = false;
        resendBtn.textContent = 'Resend Confirmation';
        err.style.color = r2.ok ? '#86EFAC' : '';
        err.textContent = r2.ok ? ('Confirmation email sent to ' + email + '. Check your inbox.') : (r2.reason || 'Could not resend confirmation.');
      });
    }

    const submitBtn = q('[data-submit]', box);
    submitBtn.addEventListener('click', async () => {
      err.textContent = '';
      err.style.color = '';
      if (resendBtn) resendBtn.hidden = true;
      const email = ($('li-email', box).value || '').trim();
      const password = $('li-password', box).value || '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        err.textContent = 'Please enter a valid email address.';
        $('li-email', box).focus();
        return;
      }
      if (!password) {
        err.textContent = 'Please enter your password.';
        $('li-password', box).focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in…';
      const res = await window.FocuslyCloud.signInWithPassword({ email, password });
      submitBtn.disabled = false;
      submitBtn.textContent = 'Log In →';

      if (!res.ok) {
        err.textContent = res.reason || 'Incorrect email or password.';
        if (res.code === 'email_not_confirmed' && resendBtn) {
          resendBtn.hidden = false;
        }
        return;
      }
      await completeAuthSession(res.session);
    });
  }

  function showForgotPassword(skipPush) {
    if (!skipPush) setPath('/forgot-password');
    ensureSharedBg();
    const box = h('<div class="reg"></div>');
    openModal(box, { label: 'Forgot Password', wide: false, dismissable: false });

    box.innerHTML =
      '<div class="reg__head">' +
      '<span class="eyebrow">PASSWORD RECOVERY</span>' +
      '<h2 class="reg__title">Reset your password</h2>' +
      '<p class="muted">Enter your registered email address and we will send you a secure recovery link.</p>' +
      '</div>' +
      '<div class="reg__body">' +
      '<label class="field"><span class="field__label">Registered Email *</span>' +
      '<input type="email" id="fp-email" autocomplete="email" required placeholder="you@example.com"></label>' +
      '</div>' +
      '<div class="reg__foot">' +
      '<button type="button" class="btn btn--ghost" data-back>Back to Login</button>' +
      '<button type="button" class="btn btn--primary" data-submit>Send Reset Link →</button>' +
      '</div>' +
      '<p class="reg__error" role="alert"></p>';

    const err = q('.reg__error', box);
    q('[data-back]', box).addEventListener('click', () => showLogin());

    const submitBtn = q('[data-submit]', box);
    submitBtn.addEventListener('click', async () => {
      err.textContent = '';
      const email = ($('fp-email', box).value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        err.textContent = 'Please enter a valid email address.';
        $('fp-email', box).focus();
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      const res = await window.FocuslyCloud.resetPasswordForEmail(email);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Reset Link →';

      if (!res.ok) {
        err.textContent = res.reason || 'Could not send reset email.';
        return;
      }

      box.innerHTML =
        '<div class="reg__head">' +
        '<span class="eyebrow">CHECK YOUR INBOX</span>' +
        '<h2 class="reg__title">Recovery link sent</h2>' +
        '<p class="muted">If an account is registered for <strong>' + esc(email) + '</strong>, a password reset link has been sent. Open the link in your email to create a new password.</p>' +
        '</div>' +
        '<div class="reg__foot">' +
        '<button type="button" class="btn btn--primary" data-go-login>Back to Login →</button>' +
        '</div>';
      q('[data-go-login]', box).addEventListener('click', () => showLogin());
    });
  }

  async function showResetPassword(skipPush) {
    if (!skipPush) setPath('/reset-password');
    ensureSharedBg();
    const box = h('<div class="reg"></div>');
    openModal(box, { label: 'Create New Password', wide: false, dismissable: false });

    const hashParams = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
    const queryParams = new URLSearchParams(window.location.search || '');
    const urlError = hashParams.get('error_description') || queryParams.get('error_description') || '';
    const session = window.FocuslyCloud && window.FocuslyCloud.getSession
      ? await window.FocuslyCloud.getSession().catch(() => null)
      : null;

    if (urlError || !session || !session.user) {
      box.innerHTML =
        '<div class="reg__head">' +
        '<span class="eyebrow">RECOVERY LINK INVALID OR EXPIRED</span>' +
        '<h2 class="reg__title">Link unavailable</h2>' +
        '<p class="muted">' + esc(urlError || 'This password recovery link has expired, was already used, or is invalid. Please request a new reset link.') + '</p>' +
        '</div>' +
        '<div class="reg__foot">' +
        '<button type="button" class="btn btn--ghost" data-go-login>Back to Login</button>' +
        '<button type="button" class="btn btn--primary" data-go-forgot>Request New Link →</button>' +
        '</div>';
      q('[data-go-login]', box).addEventListener('click', () => showLogin());
      q('[data-go-forgot]', box).addEventListener('click', () => showForgotPassword());
      return;
    }

    box.innerHTML =
      '<div class="reg__head">' +
      '<span class="eyebrow">SECURE PASSWORD RESET</span>' +
      '<h2 class="reg__title">Create New Password</h2>' +
      '<p class="muted">Enter a strong new password (minimum 8 characters with letters and numbers).</p>' +
      '</div>' +
      '<div class="reg__body">' +
      '<label class="field"><span class="field__label">Create New Password *</span>' +
      '<div class="pw-input-wrap"><input type="password" id="rp-pass" autocomplete="new-password" minlength="8" required placeholder="Min 8 chars"><button type="button" class="pw-toggle-btn" data-toggle="rp-pass" aria-label="Show password">Show</button></div></label>' +
      '<label class="field"><span class="field__label">Confirm New Password *</span>' +
      '<div class="pw-input-wrap"><input type="password" id="rp-confirm" autocomplete="new-password" minlength="8" required placeholder="Repeat new password"><button type="button" class="pw-toggle-btn" data-toggle="rp-confirm" aria-label="Show password">Show</button></div></label>' +
      '</div>' +
      '<div class="reg__foot">' +
      '<button type="button" class="btn btn--primary" data-submit>Update Password →</button>' +
      '</div>' +
      '<p class="reg__error" role="alert"></p>';

    $$('.pw-toggle-btn', box).forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = $(btn.getAttribute('data-toggle'), box);
        if (!inp) return;
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Hide' : 'Show';
      });
    });

    const err = q('.reg__error', box);
    const submitBtn = q('[data-submit]', box);
    submitBtn.addEventListener('click', async () => {
      err.textContent = '';
      const p1 = $('rp-pass', box).value || '';
      const p2 = $('rp-confirm', box).value || '';
      if (p1.length < 8 || !/[A-Za-z]/.test(p1) || !/[0-9]/.test(p1)) {
        err.textContent = 'Password must be at least 8 characters and include both letters and numbers.';
        $('rp-pass', box).focus();
        return;
      }
      if (p1 !== p2) {
        err.textContent = 'Passwords do not match.';
        $('rp-confirm', box).focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Updating…';
      const res = await window.FocuslyCloud.updatePassword(p1);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Update Password →';

      if (!res.ok) {
        err.textContent = res.reason || 'Could not update password.';
        return;
      }

      if (window.FocuslyCloud && window.FocuslyCloud.signOut) {
        await window.FocuslyCloud.signOut().catch(() => {});
      }
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', '/login');
      }

      box.innerHTML =
        '<div class="reg__head">' +
        '<span class="eyebrow">PASSWORD UPDATED</span>' +
        '<h2 class="reg__title">Password changed ✓</h2>' +
        '<p class="muted">Your password has been updated securely. You can now log in with your new password.</p>' +
        '</div>' +
        '<div class="reg__foot">' +
        '<button type="button" class="btn btn--primary" data-go-login>Log In Now →</button>' +
        '</div>';
      q('[data-go-login]', box).addEventListener('click', () => showLogin());
    });
  }

  function showGoalUpdateModal(onDone) {
    const existing = st().user;
    if (!existing) { showWelcomeAuth(); return; }
    let goals = (existing.goals || []).slice();
    const box = h('<div class="reg"></div>');
    openModal(box, { label: 'Update Learning Goal', wide: false, dismissable: true });

    box.innerHTML =
      '<div class="reg__head">' +
      '<span class="eyebrow">LEARNING GOALS</span>' +
      '<h2 class="reg__title">Update your goal(s)</h2>' +
      '</div>' +
      '<div class="reg__body">' +
      '<div class="goal-cards">' +
      GOAL_OPTIONS.map(g =>
        '<label class="goal-card' + (goals.indexOf(g.id) >= 0 ? ' is-on' : '') + '">' +
        '<input type="checkbox" value="' + g.id + '"' + (goals.indexOf(g.id) >= 0 ? ' checked' : '') + '>' +
        '<span class="goal-card__emoji" aria-hidden="true">' + g.emoji + '</span>' +
        '<b>' + g.title + '</b><span>' + g.desc + '</span>' +
        '<span class="goal-card__tick" aria-hidden="true">✓</span>' +
        '</label>').join('') +
      '</div>' +
      '</div>' +
      '<div class="reg__foot">' +
      '<button type="button" class="btn btn--primary" data-save>Save Goals</button>' +
      '</div>' +
      '<p class="reg__error" role="alert"></p>';

    const err = q('.reg__error', box);
    $$('.goal-card input', box).forEach(cb => {
      cb.addEventListener('change', () => {
        const at = goals.indexOf(cb.value);
        if (cb.checked && at < 0) goals.push(cb.value);
        if (!cb.checked && at >= 0) goals.splice(at, 1);
        cb.closest('.goal-card').classList.toggle('is-on', cb.checked);
      });
    });

    q('[data-save]', box).addEventListener('click', () => {
      if (!goals.length) { err.textContent = 'Select at least one goal.'; return; }
      store().update(s0 => { if (s0.user) s0.user.goals = goals.slice(); });
      store().syncProfile();
      closeModal();
      FV_toast('Learning goals updated', 'ok');
      if (onDone) onDone();
    });
  }

  async function logout() {
    if (loggingOut) return;
    loggingOut = true;
    try {
      if (window.FocuslyCloud && window.FocuslyCloud.signOut) {
        await window.FocuslyCloud.signOut();
      }
      store().update(s0 => {
        s0.user = null;
        s0.persistence = 'local';
      });
      closeModal();
      const top = $('topbar');
      if (top) top.hidden = true;
      destroyMountain();
      if (window.FocuslyDSA && FocuslyDSA.clearNotesCache) FocuslyDSA.clearNotesCache();
      if (window.FocuslyFlutter && FocuslyFlutter.clearCache) FocuslyFlutter.clearCache();
      const main = $('main-content');
      if (main) main.innerHTML = '';
      setPath('/', true);
      await playIntro(2500);
      showWelcomeAuth();
    } finally {
      loggingOut = false;
    }
  }

  function FV_toast(msg, type) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'toast is-show' + (type ? ' toast--' + type : '');
    clearTimeout(FV_toast._t);
    FV_toast._t = setTimeout(() => { el.className = 'toast'; }, 2800);
  }

  /* ============================================================= MOUNTAIN */
  function mountMountain() {
    const main = $('main-content');
    const s = st();
    if (!main || !s.user) return;
    if (window.FocuslyMountain2D && FocuslyMountain2D.mount) {
      FocuslyMountain2D.mount(main, s.user);
    }
  }

  function destroyMountain() {
    if (window.FocuslyMountain2D && FocuslyMountain2D.unmount) {
      FocuslyMountain2D.unmount();
    }
  }

  /* =============================================================== ROUTER */
  let currentPath = '/dashboard';

  function goPath(path, skipPush) {
    if (window.FocuslyAI && FocuslyAI.close) FocuslyAI.close();
    const cleanRaw = String(path || '/dashboard').replace(/\/+$/, '') || '/dashboard';
    if (cleanRaw.indexOf('/u/') === 0) {
      currentPath = cleanRaw;
      if (!skipPush) setPath(currentPath);
      paint();
      return;
    }
    const user = st().user;
    if (!user) {
      showWelcomeAuth();
      return;
    }
    const clean = cleanRaw;
    const hasDsa = Array.isArray(user.goals) && user.goals.indexOf('dsa') >= 0;
    const hasFlutter = Array.isArray(user.goals) && user.goals.indexOf('flutter') >= 0;

    if (clean.indexOf('/dsa') === 0 && !hasDsa) {
      currentPath = '/dashboard';
    } else if (clean.indexOf('/flutter') === 0 && !hasFlutter) {
      currentPath = '/dashboard';
    } else {
      currentPath = clean;
    }

    if (!skipPush) setPath(currentPath);
    paint();
  }

  function go(name, params, skipPush) {
    if (name === 'dsa') return goPath('/dsa', skipPush);
    return goPath('/dashboard', skipPush);
  }

  function paint() {
    const main = $('main-content');
    if (currentPath.indexOf('/u/') === 0 && window.FocuslyProfile && FocuslyProfile.renderPublic) {
      destroyMountain();
      syncTopbar();
      document.title = 'Focusly — Public Profile';
      FocuslyProfile.renderPublic(main, decodeURIComponent(currentPath.slice('/u/'.length)));
      return;
    }
    const s = st();
    if (!s.user) {
      showWelcomeAuth();
      return;
    }
    syncTopbar();

    if (currentPath === '/profile' && window.FocuslyProfile) {
      destroyMountain();
      document.title = 'Focusly — Profile & Analytics';
      FocuslyProfile.render(main, s.user);
      return;
    }
    if (currentPath === '/flutter/projects' && window.FocuslyFlutter) {
      destroyMountain();
      document.title = 'Focusly — Flutter Projects';
      FocuslyFlutter.renderProjects(main);
      return;
    }
    if (currentPath.indexOf('/flutter/assessment/') === 0 && window.FocuslyFlutter) {
      destroyMountain();
      document.title = 'Focusly — Flutter Assessment';
      FocuslyFlutter.renderAssessment(main, decodeURIComponent(currentPath.slice('/flutter/assessment/'.length)));
      return;
    }
    if (currentPath.indexOf('/flutter/project/') === 0 && window.FocuslyFlutter) {
      destroyMountain();
      document.title = 'Focusly — Flutter Project';
      FocuslyFlutter.renderProject(main, decodeURIComponent(currentPath.slice('/flutter/project/'.length)));
      return;
    }
    if (currentPath.indexOf('/flutter/theory/') === 0 && window.FocuslyFlutter) {
      destroyMountain();
      document.title = 'Focusly — Flutter Theory';
      FocuslyFlutter.renderTheory(main, decodeURIComponent(currentPath.slice('/flutter/theory/'.length)));
      return;
    }
    if (currentPath.indexOf('/flutter/room/') === 0 && window.FocuslyFlutter) {
      destroyMountain();
      document.title = 'Focusly — Flutter Learning Room';
      FocuslyFlutter.renderLearningRoom(main, decodeURIComponent(currentPath.slice('/flutter/room/'.length)));
      return;
    }
    if (currentPath.indexOf('/flutter/module/') === 0 && window.FocuslyFlutter) {
      destroyMountain();
      document.title = 'Focusly — Flutter Module';
      FocuslyFlutter.renderModule(main, decodeURIComponent(currentPath.slice('/flutter/module/'.length)));
      return;
    }
    if (currentPath === '/flutter' && window.FocuslyFlutter) {
      destroyMountain();
      document.title = 'Focusly — Flutter Track';
      FocuslyFlutter.renderDashboard(main);
      return;
    }
    if (currentPath.indexOf('/dsa/room/') === 0 && window.FocuslyDSA) {
      destroyMountain();
      const itemId = decodeURIComponent(currentPath.slice('/dsa/room/'.length));
      document.title = 'Focusly — Learning Room';
      FocuslyDSA.renderLearningRoom(main, itemId);
      return;
    }
    if (currentPath.indexOf('/dsa/module/') === 0 && window.FocuslyDSA) {
      destroyMountain();
      const modSlug = decodeURIComponent(currentPath.slice('/dsa/module/'.length));
      document.title = 'Focusly — DSA Module';
      FocuslyDSA.renderModule(main, modSlug);
      return;
    }
    if (currentPath === '/dsa' && window.FocuslyDSA) {
      destroyMountain();
      document.title = 'Focusly — DSA Roadmap';
      FocuslyDSA.renderRoadmap(main);
      return;
    }

    D.body.removeAttribute('data-track');
    mountMountain();
    updateTitle();
  }

  function updateTitle() {
    document.title = 'Focusly — Mountain World';
  }

  function syncTopbar() {
    const s = st();
    const top = $('topbar');
    if (!top) return;
    if (!s.user) {
      top.hidden = true;
      return;
    }
    top.hidden = false;

    const nm = $('topbar-name');
    const av = $('topbar-avatar');
    const logoutBtn = $('nav-logout');
    if (nm) nm.textContent = s.user.name || '';
    if (av) {
      const url = s.user.avatarUrl || s.user.photoDataUrl || '';
      av.innerHTML = url
        ? '<img src="' + esc(url) + '" alt="" />'
        : esc(String(s.user.name || 'A').charAt(0).toUpperCase());
    }
    if (logoutBtn) logoutBtn.hidden = false;
  }

  /* ============================================================== EVENTS */
  function bindApp() {
    const nav = $('topbar');
    nav && nav.addEventListener('click', e => {
      if (e.target.closest('#nav-logout')) { logout(); return; }
      if (e.target.closest('#nav-profile')) { goPath('/profile'); return; }
      if (e.target.closest('#nav-home')) { goPath('/dashboard'); return; }
      if (e.target.closest('#nav-challenges')) {
        if (currentPath !== '/dashboard') {
          goPath('/dashboard');
          setTimeout(() => {
            if (window.FocuslyMountain2D && FocuslyMountain2D.openChallenges) FocuslyMountain2D.openChallenges();
          }, 80);
        } else if (window.FocuslyMountain2D && FocuslyMountain2D.openChallenges) {
          FocuslyMountain2D.openChallenges();
        }
      }
    });
  }

  /* ================================================================= BOOT */
  async function boot() {
    bindApp();

    const initialPath = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
    if (initialPath.indexOf('/u/') === 0) {
      stopSharedBg();
      goPath(initialPath, true);
      return;
    }
    const rawHash = window.location.hash || '';
    const hashParams = new URLSearchParams(rawHash.replace(/^#/, ''));
    const queryParams = new URLSearchParams(window.location.search || '');
    const authType = hashParams.get('type') || queryParams.get('type') || '';
    const urlErrorDesc = hashParams.get('error_description') || queryParams.get('error_description') || '';
    const isRecoveryUrl = initialPath === '/reset-password' || authType === 'recovery';
    const isConfirmCallback = (initialPath === '/login' && Boolean(urlErrorDesc)) || authType === 'signup' || authType === 'email';

    if (window.FocuslyCloud && window.FocuslyCloud.onAuthStateChange) {
      window.FocuslyCloud.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') {
          showResetPassword(false);
        }
      });
    }

    const sessionPromise = window.FocuslyCloud && window.FocuslyCloud.getSession
      ? window.FocuslyCloud.getSession().catch(() => null)
      : Promise.resolve(null);

    await playIntro((isRecoveryUrl || isConfirmCallback) ? 1200 : 5000);

    if (isRecoveryUrl) {
      await showResetPassword(true);
      return;
    }

    const session = await sessionPromise;
    if (session && session.user) {
      if (isConfirmCallback) {
        FV_toast('Email confirmed! Welcome to Focusly.', 'ok');
      }
      await completeAuthSession(session);
      if (initialPath === '/profile' || initialPath.indexOf('/dsa') === 0 || initialPath.indexOf('/flutter') === 0) {
        goPath(initialPath, true);
      }
      return;
    }

    if (isConfirmCallback && urlErrorDesc) {
      showLogin(true);
      const errEl = q('.reg__error');
      const resendBtn = $('li-resend');
      if (errEl) errEl.textContent = 'Confirmation link expired or invalid: ' + urlErrorDesc + '. Enter your email and click Resend Confirmation.';
      if (resendBtn) resendBtn.hidden = false;
      return;
    }

    if (initialPath === '/login') showLogin(true);
    else if (initialPath === '/signup') showSignUp(true);
    else if (initialPath === '/forgot-password') showForgotPassword(true);
    else showWelcomeAuth(initialPath === '/welcome');
  }

  window.addEventListener('popstate', () => {
    if (window.FocuslyAI && FocuslyAI.close) FocuslyAI.close();
    const p = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
    if (p.indexOf('/u/') === 0) {
      goPath(p, true);
      return;
    }
    if (!st().user) {
      if (p === '/login') showLogin(true);
      else if (p === '/signup') showSignUp(true);
      else showWelcomeAuth(true);
      return;
    }
    goPath(p === '/' ? '/dashboard' : p, true);
  });

  function onRegistered() {
    stopSharedBg();
    goPath('/dashboard');
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* small public surface for debugging / console */
  window.FocuslyApp = {
    go: go,
    goPath: goPath,
    logout: logout,
    replayIntro: () => { introAborted = false; return playIntro(2500); },
    route: () => ({ path: currentPath })
  };
})();
