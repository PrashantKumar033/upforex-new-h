/* Horizon Cinematic: PRISM's entrance, isolated from the approved homepage. */
(() => {
  'use strict';

  const root = document.getElementById('uf-home');
  if (!root) return;
  const intro = root.querySelector('#cinema-intro');
  const brand = root.querySelector('#intro-brand');
  const canvas = root.querySelector('#intro-motion');
  const navBrand = root.querySelector('.site-header .brand img');
  const skip = root.querySelector('#skip-intro');
  const replay = root.querySelector('#replay-intro');
  const heroTitle = root.querySelector('#hero-title');
  if (!intro || !brand || !canvas || !navBrand || !skip || !replay) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supported = typeof Element.prototype.animate === 'function';
  const canMove = () => supported && !reduce.matches && !root.classList.contains('motion-paused') && !document.hidden;
  const sessionKey = 'uf-horizon-cinematic-v1';
  let run = 0;
  let animations = [];
  let safetyTimer = 0;
  let revealTimer = 0;
  let priorFocus = null;
  let previousOverflow = null;
  let previousGutter = null;
  let previousLogoOpacity = null;
  let inertStates = [];
  let replaying = false;

  // The same blue-to-emerald ribbon field used by the PRISM entrance.
  // It runs only while this short overlay is visible, at a capped pixel density.
  function makeField() {
    let ctx = null;
    try { ctx = canvas.getContext('2d'); } catch (_) { /* Logo-only fallback. */ }
    if (!ctx) return { start() {}, stop() {} };
    let width = 1;
    let height = 1;
    let last = 0;
    let raf = 0;
    let active = false;

    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.00028;
      const origin = width * 0.5;
      for (let n = 0; n < 19; n++) {
        const band = n / 18;
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, 'rgba(46,76,199,0)');
        gradient.addColorStop(0.38, `rgba(49,111,238,${0.08 + band * 0.16})`);
        gradient.addColorStop(0.68, `rgba(30,210,200,${0.13 + band * 0.20})`);
        gradient.addColorStop(1, `rgba(60,255,25,${0.10 + band * 0.16})`);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = n % 5 === 0 ? 1.4 : 0.65;
        ctx.beginPath();
        for (let i = 0; i <= 68; i++) {
          const p = i / 68;
          const x = width * p;
          const y = height * 0.5
            + Math.sin(p * 7.2 + n * 0.19 + t * 2.2) * height * 0.14
            + Math.cos(p * 3.1 + t * 1.1) * height * 0.10
            + (band - 0.5) * height * 0.22
            + Math.pow((x - origin) / Math.max(1, width), 2) * height * 0.20;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      for (let n = 0; n < 38; n++) {
        const x = (n * 113.37 + t * 20) % width;
        const y = height * (0.20 + ((n * 83.17) % 70) / 100) + Math.sin(t + n) * 8;
        ctx.fillStyle = `rgba(155,255,184,${0.15 + 0.18 * (Math.sin(t + n) + 1) / 2})`;
        const size = n % 4 === 0 ? 2 : 1;
        ctx.fillRect(x, y, size, size);
      }
    }

    function frame(time) {
      raf = 0;
      if (!active || !canMove() || intro.hidden) return;
      if (time - last >= 1000 / 30) {
        last = time;
        draw(time);
      }
      raf = requestAnimationFrame(frame);
    }

    return {
      start() {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        active = true;
        last = performance.now();
        draw(last);
        if (!raf) raf = requestAnimationFrame(frame);
      },
      stop() {
        active = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      }
    };
  }

  const field = makeField();
  function inlineProperty(element, property) {
    return { value: element.style.getPropertyValue(property), priority: element.style.getPropertyPriority(property) };
  }
  function restoreProperty(element, property, state) {
    if (state && state.value) element.style.setProperty(property, state.value, state.priority);
    else element.style.removeProperty(property);
  }

  function finishIntro(reason = 'complete') {
    if (intro.hidden) return;
    run++;
    clearTimeout(safetyTimer);
    clearTimeout(revealTimer);
    safetyTimer = revealTimer = 0;
    animations.forEach(animation => {
      animation.onfinish = null;
      animation.cancel();
    });
    animations = [];
    field.stop();
    intro.hidden = true;
    inertStates.forEach(({ element, inert }) => { element.inert = inert; });
    inertStates = [];
    restoreProperty(document.body, 'overflow', previousOverflow);
    restoreProperty(document.documentElement, 'scrollbar-gutter', previousGutter);
    restoreProperty(navBrand, 'opacity', previousLogoOpacity);
    root.classList.remove('intro-running', 'intro-hero-go');

    if (reason === 'skip' && heroTitle) {
      heroTitle.setAttribute('tabindex', '-1');
      heroTitle.focus({ preventScroll: true });
    } else if (replaying && priorFocus && priorFocus.isConnected && !priorFocus.inert && !priorFocus.disabled && reason !== 'hidden') {
      priorFocus.focus({ preventScroll: true });
    } else if (document.activeElement === skip) {
      skip.blur();
    }
    priorFocus = null;
  }

  function startIntro(isReplay = false) {
    if (!canMove()) return;
    if (!intro.hidden) finishIntro();
    replaying = isReplay;
    priorFocus = document.activeElement;
    if (isReplay) {
      const behavior = inlineProperty(document.documentElement, 'scroll-behavior');
      document.documentElement.style.setProperty('scroll-behavior', 'auto', 'important');
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      restoreProperty(document.documentElement, 'scroll-behavior', behavior);
    }
    const thisRun = ++run;
    previousOverflow = inlineProperty(document.body, 'overflow');
    previousGutter = inlineProperty(document.documentElement, 'scrollbar-gutter');
    previousLogoOpacity = inlineProperty(navBrand, 'opacity');
    intro.hidden = false;
    root.classList.add('intro-running');
    root.classList.remove('intro-hero-go');

    // Install the fail-open watchdog before starting any effect or DOM lock.
    safetyTimer = window.setTimeout(() => {
      if (run === thisRun) finishIntro('timeout');
    }, 2250);

    try {
      inertStates = Array.from(root.children)
        .filter(element => element !== intro)
        .map(element => ({ element, inert: element.inert }));
      inertStates.forEach(({ element }) => { element.inert = true; });
      // Preserve the header's horizontal position when the scroll lock hides
      // a classic scrollbar, so the logo can land without a sideways jump.
      if (window.CSS && CSS.supports('scrollbar-gutter', 'stable') &&
          getComputedStyle(document.documentElement).scrollbarGutter === 'auto') {
        document.documentElement.style.setProperty('scrollbar-gutter', 'stable');
      }
      document.body.style.overflow = 'hidden';
      navBrand.style.opacity = '0';
      field.start();

      const source = brand.getBoundingClientRect();
      const target = navBrand.getBoundingClientRect();
      if (!source.width || !source.height || !target.width || !target.height) {
        finishIntro('layout');
        return;
      }
      const dx = target.left + target.width / 2 - source.left - source.width / 2;
      const dy = target.top + target.height / 2 - source.top - source.height / 2;
      const scale = Math.min(target.width / source.width, target.height / source.height);
      const duration = 1700;
      const logoAnimation = brand.animate([
        { transform: 'scale(1.23) translateY(12px)', opacity: 0, filter: 'blur(8px)' },
        { transform: 'scale(1)', opacity: 1, filter: 'blur(0)', offset: 0.3 },
        { transform: 'scale(1.02)', opacity: 1, filter: 'blur(0)', offset: 0.64 },
        { transform: `translate(${dx}px,${dy}px) scale(${scale})`, opacity: 1, filter: 'blur(0)' }
      ], { duration, easing: 'cubic-bezier(.35,0,.2,1)', fill: 'both' });
      animations.push(logoAnimation);
      animations.push(intro.animate([
        { backgroundColor: '#080e15' },
        { backgroundColor: '#080e15', offset: 0.67 },
        { backgroundColor: 'transparent' }
      ], { duration, fill: 'both' }));
      [canvas, intro.querySelector('.intro-caption'), intro.querySelector('.intro-flare')]
        .filter(Boolean).forEach(element => {
          animations.push(element.animate([
            { opacity: 1 }, { opacity: 1, offset: 0.62 }, { opacity: 0 }
          ], { duration, fill: 'both' }));
        });

      // The approved Horizon animations begin as the logo glides into its header.
      revealTimer = window.setTimeout(() => {
        if (run === thisRun && !intro.hidden) root.classList.add('intro-hero-go');
      }, 1120);
      logoAnimation.onfinish = () => {
        if (run === thisRun) finishIntro();
      };
      skip.focus({ preventScroll: true });
    } catch (_) {
      finishIntro('unsupported');
    }
  }

  skip.addEventListener('click', () => finishIntro('skip'));
  replay.addEventListener('click', () => startIntro(true));
  document.addEventListener('keydown', event => {
    if (intro.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      finishIntro('skip');
    } else if (event.key === 'Tab') {
      event.preventDefault();
      skip.focus({ preventScroll: true });
    }
  }, true);

  function syncMotion() {
    replay.disabled = !supported || reduce.matches || root.classList.contains('motion-paused');
    if (!canMove() && !intro.hidden) finishIntro(document.hidden ? 'hidden' : 'motion');
  }
  if (typeof reduce.addEventListener === 'function') reduce.addEventListener('change', syncMotion);
  else if (typeof reduce.addListener === 'function') reduce.addListener(syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  window.addEventListener('resize', () => {
    if (!intro.hidden) finishIntro('resize');
  }, { passive: true });
  if ('MutationObserver' in window) {
    new MutationObserver(syncMotion).observe(root, { attributes: true, attributeFilter: ['class'] });
  }
  syncMotion();
  // The HTML control stays hidden if initialization or JavaScript is unavailable.
  replay.hidden = false;

  let alreadyPlayed = false;
  try { alreadyPlayed = sessionStorage.getItem(sessionKey) === '1'; } catch (_) { /* Storage may be disabled. */ }
  if (!alreadyPlayed && canMove() && !location.hash && window.scrollY < 30) {
    requestAnimationFrame(() => {
      if (!canMove() || location.hash || window.scrollY >= 30) return;
      startIntro();
      try { sessionStorage.setItem(sessionKey, '1'); } catch (_) { /* Entrance still works without storage. */ }
    });
  }
})();
