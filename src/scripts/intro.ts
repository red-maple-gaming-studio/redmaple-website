// Intro to header logo (Figma S8, intro key frames 1-4):
// 1. the W9 studio intro plays (0-4.2 s);
// 2. it ends on the big Red Maple logo in the centre (4.2-5.0 s);
// 3. the logo shrinks and glides into the top bar in 0.8 s, never fading; the page fades in and the top bar slides down;
// 4. the logo stays there as the header logo.
// Skip intro (button, Esc or Enter) jumps straight to step 3.

const html = document.documentElement;
const intro = document.querySelector<HTMLElement>('[data-intro]');
const big = document.querySelector<HTMLElement>('[data-intro-logo]');
const brand = document.querySelector<HTMLElement>('[data-brand]');
const header = document.querySelector<HTMLElement>('[data-header]');
const skipBtn = document.querySelector<HTMLButtonElement>('[data-intro-skip]');

const HOLD_AT = 4200; // W9 intro ends, big logo shows
const FLY_AT = 5000; // logo starts to move
const FLY_MS = 800;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';

if (intro && big && brand && header && html.classList.contains('intro-on')) {
  const start = performance.now();
  let flying = false;
  const timers: number[] = [];

  const showHold = () => intro.classList.add('is-hold');

  const fly = () => {
    if (flying) return;
    flying = true;
    timers.forEach(clearTimeout);
    showHold();
    // Where the header logo ends up once the top bar is in place.
    header.style.transition = 'none';
    header.style.transform = 'none';
    const to = brand.getBoundingClientRect();
    header.style.transform = '';
    void header.offsetWidth;
    header.style.transition = '';
    const from = big.getBoundingClientRect();
    const s = to.height / from.height;
    const dx = to.left - from.left;
    const dy = to.top - from.top;

    html.classList.add('intro-leaving');
    const anim = big.animate(
      [{ transform: 'translate(0, 0) scale(1)' }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }],
      { duration: FLY_MS, easing: EASE, fill: 'forwards' },
    );
    const done = () => {
      html.classList.remove('intro-on', 'intro-leaving');
      intro.remove();
    };
    anim.finished.then(done, done);
    window.setTimeout(done, FLY_MS + 400); // in case the animation never reports back
  };

  timers.push(window.setTimeout(showHold, HOLD_AT - (performance.now() - start)));
  timers.push(window.setTimeout(fly, FLY_AT - (performance.now() - start)));
  skipBtn?.addEventListener('click', fly);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Enter') fly();
  });
}
