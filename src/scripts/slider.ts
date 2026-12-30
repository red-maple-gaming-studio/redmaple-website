// Home project slider. The yellow bar's CSS animation is the clock: when it ends, the next slide comes. 7 s, or the slide's own data-time.
// So pausing is one class (.is-paused), and with reduced motion, where the bar does not run, nothing moves on its own.
const slider = document.querySelector<HTMLElement>('[data-slider]');

if (slider) {
  const html = document.documentElement;
  const slides = [...slider.querySelectorAll<HTMLElement>('[data-slide]')];
  const dots = [...slider.querySelectorAll<HTMLElement>('[data-dot]')];
  const bar = slider.querySelector<HTMLElement>('[data-bar]')!;
  const now = slider.querySelector<HTMLElement>('[data-now]')!;
  const FADE_MS = 600;
  const SWIPE_PX = 40;
  let at = 0;

  const runBar = () => {
    bar.classList.remove('is-run');
    bar.style.animationDuration = slides[at].dataset.time ?? '';
    void bar.offsetWidth; // from zero again
    bar.classList.add('is-run');
  };

  const go = (to: number) => {
    to = (to + slides.length) % slides.length;
    if (to === at) return;
    const out = slides[at];
    // Focus must not stay in a slide that goes away, nor on the old dot.
    if (out.contains(document.activeElement) || dots.includes(document.activeElement as HTMLElement)) dots[to].focus();
    out.classList.replace('is-on', 'is-out');
    out.inert = true;
    window.setTimeout(() => out.classList.remove('is-out'), FADE_MS);
    slides[to].classList.remove('is-out');
    slides[to].classList.add('is-on');
    slides[to].inert = false;
    dots[at].removeAttribute('aria-current');
    dots[to].setAttribute('aria-current', 'true');
    at = to;
    slider.dataset.at = String(at);
    now.textContent = `0${at + 1}`;
    runBar();
  };

  // Chrome sometimes ends the bar right after it starts, with 0 s elapsed, when a slide draws on a canvas: then the bar just starts again.
  bar.addEventListener('animationend', (e) => (e.elapsedTime > 1 ? go(at + 1) : runBar()));
  slider.querySelectorAll<HTMLElement>('[data-step]').forEach((el) => el.addEventListener('click', () => go(at + Number(el.dataset.step))));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
  slider.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') go(at - 1);
    else if (e.key === 'ArrowRight') go(at + 1);
    else return;
    e.preventDefault();
  });

  // Paused while the mouse is on it, a finger is down, or the keyboard focus is inside.
  // A mouse click also leaves focus behind, but that must not hold the slider once the mouse has gone.
  let over = false;
  let touch: { x: number; y: number } | null = null;
  const update = () => slider.classList.toggle('is-paused', over || !!touch || !!slider.querySelector(':focus-visible'));
  slider.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') over = true;
    update();
  });
  slider.addEventListener('pointerleave', () => {
    over = false;
    update();
  });
  slider.addEventListener('focusin', update);
  slider.addEventListener('focusout', () => window.setTimeout(update));

  slider.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !e.isPrimary) return;
    touch = { x: e.clientX, y: e.clientY };
    update();
  });
  const lift = (e: PointerEvent) => {
    if (!touch || !e.isPrimary) return;
    const dx = e.clientX - touch.x;
    const dy = e.clientY - touch.y;
    touch = null;
    update();
    if (e.type === 'pointerup' && Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) go(at + (dx < 0 ? 1 : -1));
  };
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);

  const start = () => {
    slider.classList.add('is-ready');
    runBar();
  };
  if (html.classList.contains('intro-on')) {
    const seen = new MutationObserver(() => {
      if (html.classList.contains('intro-on')) return;
      seen.disconnect();
      start();
    });
    seen.observe(html, { attributeFilter: ['class'] });
  } else start();
}
