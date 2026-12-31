/* ============================================================================
   FOCUSLY · effects.js
   Aceternity UI & Magic UI inspired micro-interaction engine:
     - Cursor-following Card Spotlight (.ac-spotlight)
     - 3D Card Tilt (.ac-tilt)
     - Text Generate word reveal (.ac-text-gen)
     - Milestone Sparkle Burst (FocuslyEffects.burst)
   Respects prefers-reduced-motion and skips heavy tilt on touch devices.
   ========================================================================== */
(function () {
  'use strict';

  const D = document;
  const reduced = () => !!(D.defaultView && D.defaultView.matchMedia &&
    D.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const isTouch = () => 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  let rafPending = false;
  let lastEvent = null;

  function handlePointerMove(e) {
    if (reduced() || isTouch()) return;
    lastEvent = e;
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      const ev = lastEvent;
      if (!ev || !ev.target || !ev.target.closest) return;

      const spot = ev.target.closest('.ac-spotlight, .goal-card, .challenge-track-card, .dash-card, .project-card, .card, .stat, .lesson-card');
      if (spot) {
        const rect = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', (ev.clientX - rect.left) + 'px');
        spot.style.setProperty('--my', (ev.clientY - rect.top) + 'px');
      }

      const tilt = ev.target.closest('.ac-tilt, .challenge-track-card, .project-card, .badge');
      if (tilt) {
        const rect = tilt.getBoundingClientRect();
        const px = (ev.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const py = (ev.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        const rx = (-py * 7).toFixed(2);
        const ry = (px * 7).toFixed(2);
        tilt.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      }
    });
  }

  function handlePointerOut(e) {
    if (!e.target || !e.target.closest) return;
    const tilt = e.target.closest('.ac-tilt, .challenge-track-card, .project-card');
    if (tilt && (!e.relatedTarget || !tilt.contains(e.relatedTarget))) {
      tilt.style.transform = '';
    }
  }

  function textGenerate(root) {
    if (reduced()) return;
    const container = root || D;
    const els = container.querySelectorAll('.ac-text-gen:not([data-gen-done]), .view__head h1:not([data-gen-done]), .dash-head h1:not([data-gen-done])');
    els.forEach(el => {
      el.setAttribute('data-gen-done', '1');
      const text = el.textContent || '';
      const words = text.trim().split(/\s+/);
      if (words.length <= 1 || words.length > 28) return;
      el.innerHTML = words.map((w, i) =>
        `<span class="ac-word" style="animation-delay:${i * 42}ms">${w.replace(/</g, '&lt;')}</span>`
      ).join(' ');
    });

    const cards = container.querySelectorAll('.card, .stat, .lesson-card, .project-card, .sprint-card, .quiz-card');
    cards.forEach((c, idx) => {
      if (c.dataset.staggerDone) return;
      c.dataset.staggerDone = '1';
      c.classList.add('ac-spotlight');
      c.style.animation = `acViewIn 0.44s cubic-bezier(0.22, 1, 0.36, 1) ${Math.min(idx, 10) * 45}ms both`;
    });
  }

  function burst(x, y) {
    if (reduced()) return;
    const cx = x != null ? x : window.innerWidth / 2;
    const cy = y != null ? y : window.innerHeight / 2;
    const colors = ['#b4a8ff', '#38bdf8', '#e6b96a', '#7fe3c0'];
    for (let i = 0; i < 18; i++) {
      const p = D.createElement('span');
      p.className = 'ac-sparkle-particle';
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.3;
      const dist = 48 + Math.random() * 72;
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', Math.round(Math.cos(angle) * dist) + 'px');
      p.style.setProperty('--dy', Math.round(Math.sin(angle) * dist) + 'px');
      D.body.appendChild(p);
      setTimeout(() => p.remove(), 750);
    }
  }

  D.addEventListener('pointermove', handlePointerMove, { passive: true });
  D.addEventListener('pointerout', handlePointerOut, { passive: true });

  window.FocuslyEffects = { textGenerate, burst };
})();
