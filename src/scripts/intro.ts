// Studio intro (Figma S8). Times in seconds:
// 0-4.2    black fades, sword, shield, leaf, sweep and glow, RED MAPLE, line, GAMING STUDIO (all CSS);
// 4.2-4.45 the words and glow fade out, the top bar slides down with its RED MAPLE text, the page fades in;
// 4.45-5.15 the same emblem moves and shrinks into the bar's empty emblem spot;
// 5.15     rest: the cover is removed and the header logo is whole.
// Skip intro (button, Esc or Enter) jumps to 4.2 at once, and the intro does not load on later visits.
import { rememberSkip } from './skip-intro';

const html = document.documentElement;
const intro = document.querySelector<HTMLElement>('[data-intro]');
const emblem = document.querySelector<HTMLElement>('[data-intro-emblem]');
const brand = document.querySelector<HTMLElement>('[data-brand] img');
const skipBtn = document.querySelector<HTMLButtonElement>('[data-intro-skip]');

const LEAVE_AT = 4200;
const FADE_MS = 250;
const MOVE_MS = 700;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
// The emblem's drawing inside its 440-unit box, in units of the logo file (1813 x 835): same shapes, 0.4103 of the size.
const BOX = 440;
const LOGO_H = 835;
const DRAWN = 0.4103;
const OFFSET = { x: 90.3, y: 48.5 };

if (intro && emblem && brand && html.classList.contains('intro-on')) {
  let leaving = false;
  // The pieces run in CSS from the first paint, so count from there and not from this script's start.
  const played = Number(intro.querySelector('.intro__black')?.getAnimations()[0]?.currentTime ?? 0);
  const done = () => {
    html.classList.remove('intro-on', 'intro-leaving');
    intro.remove();
  };

  const move = () => {
    // The top bar is in place by now: drop the last bit of its slide before reading the target.
    document.querySelector<HTMLElement>('[data-header]')?.style.setProperty('transition', 'none');
    const from = emblem.getBoundingClientRect();
    const to = brand.getBoundingClientRect();
    if (!to.height) return done(); // the page opened scrolled down, with the slim bar
    const unit = from.width / BOX; // px per emblem unit now
    const scale = to.height / LOGO_H / (DRAWN * unit);
    const dx = to.left - from.left - OFFSET.x * unit * scale;
    const dy = to.top - from.top - OFFSET.y * unit * scale;
    const anim = emblem.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }], {
      duration: MOVE_MS,
      easing: EASE,
      fill: 'forwards',
    });
    anim.finished.then(done, done);
    window.setTimeout(done, MOVE_MS + 400); // in case the animation never reports back
  };

  const leave = () => {
    if (leaving) return;
    leaving = true;
    clearTimeout(timer);
    // On an early skip the emblem is whole at once.
    intro.querySelectorAll('.intro__piece, .intro__black').forEach((el) => el.getAnimations().forEach((a) => a.finish()));
    intro.querySelectorAll('.intro__wordmark, .intro__line, .intro__subtitle, .intro__glow, .intro__sweep').forEach((el) => {
      el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: FADE_MS, easing: 'ease-out', fill: 'forwards' });
    });
    html.classList.add('intro-leaving');
    window.setTimeout(move, FADE_MS);
  };

  const timer = window.setTimeout(leave, LEAVE_AT - played);
  const skip = () => {
    if (leaving) return;
    rememberSkip('rm-skip-intro-studio');
    leave();
  };
  skipBtn?.addEventListener('click', skip);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Enter') skip();
  });
}
