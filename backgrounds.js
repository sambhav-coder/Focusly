/* ============================================================================
   FOCUSLY · backgrounds.js
   Centralised motivational background system.

   One component, used by the mountain, the DSA interface, the Flutter
   interface and the dashboards, so every surface behaves identically:
   slow cross-fade every ~2.6s, hard dark scrim + blur so text always wins,
   paused while the tab is hidden, and completely static under
   prefers-reduced-motion.

   Usage:
     FocuslyBackgrounds.mount(element, 'dsa')   // prepend the layer
     FocuslyBackgrounds.set('flutter')          // swap collection in place
     FocuslyBackgrounds.unmount()               // remove + stop the timer
   ========================================================================== */
(function () {
  'use strict';

  const D = document;

  const COLLECTIONS = {
    dsa: 'assets/bg/manifest-dsa.json',
    flutter: 'assets/bg/manifest-flutter.json',
    journey: 'assets/bg/manifest-journey.json',
    intro: 'assets/bg/manifest-intro.json'
  };

  const DEFAULTS = {
    dsa: ['assets/intro/code.jpg', 'assets/intro/study.jpg'],
    flutter: ['assets/intro/code.jpg', 'assets/intro/study.jpg'],
    journey: ['assets/intro/climber.jpg', 'assets/intro/trail.jpg', 'assets/intro/sunrise.jpg'],
    intro: ['assets/intro/climber.jpg', 'assets/intro/trail.jpg', 'assets/intro/sunrise.jpg']
  };

  const INTERVAL = 2600;

  const reduced = () => !!(D.defaultView && D.defaultView.matchMedia &&
    D.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const cache = {};
  let host = null;
  let layers = [];
  let timer = null;
  let current = 'journey';
  let images = [];
  let index = 0;
  let front = 0;
  let mounted = false;

  function loadManifest(name) {
    if (cache[name]) return Promise.resolve(cache[name]);
    const url = COLLECTIONS[name];
    if (!url) return Promise.resolve([]);
    return fetch(url)
      .then(r => (r.ok ? r.json() : null))
      .then(list => {
        const files = Array.isArray(list) ? list.filter(f => typeof f === 'string' && /\.(jpe?g|png|webp)$/i.test(f)) : [];
        cache[name] = files.length ? files : (DEFAULTS[name] || []);
        return cache[name];
      })
      .catch(() => {
        cache[name] = DEFAULTS[name] || [];
        return cache[name];
      });
  }

  function preload(src) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function build() {
    host = D.createElement('div');
    host.className = 'focusly-bg';
    host.setAttribute('aria-hidden', 'true');

    layers = [D.createElement('div'), D.createElement('div')];
    layers.forEach((l, i) => {
      l.className = 'focusly-bg__layer' + (i === 0 ? ' is-front' : '');
      host.appendChild(l);
    });

    const scrim = D.createElement('div');
    scrim.className = 'focusly-bg__scrim';
    host.appendChild(scrim);
  }

  function paint() {
    if (!images.length) return;
    const src = images[index % images.length];
    const back = layers[1 - front];
    const frontLayer = layers[front];

    preload(src).then(ok => {
      if (!ok || !mounted) { index++; return; }
      back.style.backgroundImage = 'url("' + ok + '")';
      back.classList.add('is-front');
      frontLayer.classList.remove('is-front');
      front = 1 - front;
      index++;
    });
  }

  function start() {
    stop();
    if (reduced()) return;           // static: show the first image only
    timer = setInterval(() => {
      if (D.hidden) return;          // pause when the tab is not visible
      paint();
    }, INTERVAL);
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  async function set(name) {
    current = COLLECTIONS[name] ? name : 'journey';
    index = 0;
    images = await loadManifest(current);
    if (!mounted) return;
    paint();
    start();
  }

  function mount(element, name) {
    if (!element) return;
    unmount();
    build();
    element.insertBefore(host, element.firstChild);
    mounted = true;
    element.classList.add('has-bg');
    set(name || 'journey');
  }

  function unmount() {
    stop();
    if (host) {
      const parent = host.parentNode;
      if (parent) {
        parent.removeChild(host);
        parent.classList.remove('has-bg');
      }
    }
    host = null;
    layers = [];
    mounted = false;
  }

  D.addEventListener('visibilitychange', () => {
    if (D.hidden) stop();
    else if (mounted) start();
  });

  window.FocuslyBackgrounds = {
    mount: mount,
    set: set,
    unmount: unmount,
    current: () => current,
    interval: INTERVAL
  };
})();
