/* ============================================================================
   FOCUSLY · design/motion.js
   Foundations motion layer. Complements effects.js (which owns spotlight, tilt,
   text-generate). This file owns:
     - [data-reveal] scroll reveal with stagger  (FocuslyMotion.reveal)
     - magnetic buttons  (.btn--magnetic)
     - self-healing auto-scan of #main-content after every route render
   Honours prefers-reduced-motion. No effect on storage, 3D, Supabase or AI.
   ========================================================================== */
(function () {
  'use strict';
  const D = document;
  const reduce = () => !!(D.defaultView && D.defaultView.matchMedia &&
    D.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let io = null;
  function observer() {
    if (io || !('IntersectionObserver' in window)) return io;
    io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Math.min(Number(el.getAttribute('data-reveal-delay') || 0), 480);
        el.style.transitionDelay = delay + 'ms';
        el.classList.add('reveal', 'is-in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    return io;
  }

  function reveal(root) {
    const scope = root || D;
    const els = scope.querySelectorAll('[data-reveal]:not(.is-in)');
    if (!els.length) return;
    if (reduce()) { els.forEach(el => el.classList.add('reveal', 'is-in')); return; }
    const ob = observer();
    els.forEach(el => { el.classList.add('reveal'); ob ? ob.observe(el) : el.classList.add('is-in'); });
  }

  /* magnetic buttons — subtle pointer attraction on fine pointers */
  function magnetic(el) {
    if (reduce()) return;
    const strength = Number(el.getAttribute('data-magnetic') || 6);
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `translate(${(x * strength).toFixed(1)}px, ${(y * strength - 1).toFixed(1)}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }

  function scan() {
    reveal(D);
    D.querySelectorAll('.btn--magnetic:not([data-mag])').forEach(b => { b.setAttribute('data-mag', '1'); magnetic(b); });
  }

  function start() {
    scan();
    const main = D.getElementById('main-content');
    if (main && 'MutationObserver' in window) {
      new MutationObserver(() => scan()).observe(main, { childList: true });
    }
    // re-scan once late for content revealed by async state (fonts lost, stats loaded)
    setTimeout(scan, 600);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();

  window.FocuslyMotion = { reveal, scan, magnetic };
})();
