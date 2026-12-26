// Intro end (Figma S8 "Intro end 1-4" and the note "only the emblem moves"):
// 0-4.2 s     the W9 studio intro plays and holds its last frame (big emblem, RED MAPLE, GAMING STUDIO);
// 4.2-4.45 s  the big text fades out and the top bar slides in, its emblem spot still empty;
// 4.45-5.15 s only the emblem moves and scales into that spot (one transform, 700 ms), while the
//             dark cover fades and the page fades in;
// 5.15 s      the bar's own emblem layer takes over at the same place and the intro is removed.
// Skip (button, Esc or Enter) goes straight to the end. Reduced motion never starts the intro.

const html = document.documentElement;
const intro = document.querySelector<HTMLElement>('[data-intro]');
const cover = document.querySelector<HTMLElement>('[data-intro-cover]');
const emblem = document.querySelector<HTMLElement>('[data-intro-emblem]');
const mark = document.querySelector<HTMLElement>('[data-brand-mark]');
const header = document.querySelector<HTMLElement>('[data-header]');
const skipBtn = document.querySelector<HTMLButtonElement>('[data-intro-skip]');

const TEXT_AT = 4200;
const MOVE_AT = 4450;
const MOVE_MS = 700;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';

// Where the W9 logo box sits on the header logo. The W9 box is 440 units and the header logo
// 1813 x 835 units. The shield is at (100.1, 130.9) in W9 units and at (24, 202.5) in logo units;
// one W9 unit is 2.435 logo units.
const K = 2.435;
const BOX_X = 24 - 100.1 * K; // logo units
const BOX_Y = 202.5 - 130.9 * K;
const BOX_SIZE = 440 * K;

if (intro && cover && emblem && mark && header && html.classList.contains('intro-on')) {
  const start = performance.now();
  const timers: number[] = [];
  let ended = false;
  let moving = false;

  const end = () => {
    if (ended) return;
    ended = true;
    timers.forEach(clearTimeout);
    html.classList.remove('intro-on', 'intro-text-out', 'intro-leaving');
    intro.remove();
    cover.remove();
  };

  const textOut = () => html.classList.add('intro-text-out');

  const move = () => {
    if (moving || ended) return;
    moving = true;
    textOut();
    // The bar's emblem box once the top bar is in place (read with the bar's slide taken off).
    header.style.transition = 'none';
    header.style.transform = 'none';
    const to = mark.getBoundingClientRect();
    header.style.transform = '';
    void header.offsetWidth;
    header.style.transition = '';
    const unit = to.height / 835;
    const from = emblem.getBoundingClientRect();
    const s = (BOX_SIZE * unit) / from.width;
    const dx = to.left + BOX_X * unit - from.left;
    const dy = to.top + BOX_Y * unit - from.top;

    html.classList.add('intro-leaving');
    const anim = emblem.animate(
      [{ transform: 'translate(0, 0) scale(1)' }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }],
      { duration: MOVE_MS, easing: EASE, fill: 'forwards' },
    );
    anim.finished.then(end, end);
    timers.push(window.setTimeout(end, MOVE_MS + 400)); // in case the animation never reports back
  };

  const at = (ms: number, fn: () => void) =>
    timers.push(window.setTimeout(fn, Math.max(0, ms - (performance.now() - start))));
  at(TEXT_AT, textOut);
  at(MOVE_AT, move);
  skipBtn?.addEventListener('click', end);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Enter') end();
  });
}
