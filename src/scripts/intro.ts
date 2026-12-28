// Studio intro (Figma S8). Base.astro picks Intro A, B, C or D at random; all end with the same emblem move.
// Intro A, times in seconds:
// 0-4.2    black fades, sword, shield, leaf, sweep and glow, RED MAPLE, line, GAMING STUDIO (all CSS);
// 4.2-4.45 the words and glow fade out, the top bar slides down with its RED MAPLE text, the page fades in;
// 4.45-5.15 the same emblem moves and shrinks into the bar's empty emblem spot;
// 5.15     rest: the cover is removed and the header logo is whole.
// Intros B, C (tree) and D (knight) (html.intro-film, data-film), in the film's own time; B's times, C and D are 4.15 s later:
// 0-3.05    the film plays, then pauses;
// 3.05-3.2  the live emblem fades in exactly over the film's emblem;
// 3.2-3.45  the film fades out, the top bar slides down;
// 3.45-4.15 the emblem moves as in Intro A while the page fades in.
// A film that has not started after 1.5 s, or fails, is dropped and Intro A plays.
// Skip intro (button, Esc or Enter) jumps to 4.2 (A), 3.2 (B) or 7.35 (C, D) at once, and no intro loads on later visits.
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
// The films: size, where the emblem's 440-unit box sits in it (fitted to the frame at the handoff), and the handoff in seconds.
const FILMS: Record<string, { w: number; h: number; x: number; y: number; unit: number; at: number }> = {
  b: { w: 1920, h: 1080, x: 386.37, y: 268.44, unit: 1.236, at: 3.05 },
  c: { w: 1440, h: 960, x: 16.66, y: 157.61, unit: 0.7841, at: 7.2 },
  d: { w: 1440, h: 960, x: 21.65, y: 317.13, unit: 0.7838, at: 7.2 },
};
const FILM = FILMS[document.documentElement.dataset.film ?? 'b'];
const HANDOFF_MS = 150;
const START_MS = 1500;
const STALL_MS = FILM.at * 1000 + 2950; // from its start

if (intro && emblem && brand && html.classList.contains('intro-on')) {
  let leaving = false;
  let timer = 0;
  let film = html.classList.contains('intro-film') ? intro.querySelector<HTMLVideoElement>('.intro__film') : null;
  const done = () => {
    html.classList.remove('intro-on', 'intro-film', 'intro-handoff', 'intro-leaving');
    delete html.dataset.film;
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

  // The live emblem, exactly over the film's.
  const placeEmblem = () => {
    if (!film || html.classList.contains('intro-handoff')) return;
    const box = film.getBoundingClientRect();
    const fit = getComputedStyle(film).objectFit === 'contain' ? Math.min : Math.max;
    const scale = fit(box.width / FILM.w, box.height / FILM.h);
    intro.style.setProperty('--L', `${BOX * FILM.unit * scale}px`);
    intro.style.setProperty('--bx', `${box.left + box.width / 2 + (FILM.x - FILM.w / 2) * scale}px`);
    intro.style.setProperty('--by', `${box.top + box.height / 2 + (FILM.y - FILM.h / 2) * scale}px`);
    html.classList.add('intro-handoff');
  };

  const leave = () => {
    if (leaving) return;
    leaving = true;
    clearTimeout(timer);
    if (film) {
      film.pause();
      placeEmblem();
      emblem.getAnimations().forEach((a) => a.finish());
      html.classList.add('intro-leaving');
      window.setTimeout(move, FADE_MS);
      return;
    }
    // On an early skip the emblem is whole at once.
    intro.querySelectorAll('.intro__piece, .intro__black').forEach((el) => el.getAnimations().forEach((a) => a.finish()));
    intro.querySelectorAll('.intro__wordmark, .intro__line, .intro__subtitle, .intro__glow, .intro__sweep').forEach((el) => {
      el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: FADE_MS, easing: 'ease-out', fill: 'forwards' });
    });
    html.classList.add('intro-leaving');
    window.setTimeout(move, FADE_MS);
  };

  const playA = () => {
    // The pieces run in CSS from the first paint, so count from there and not from this script's start.
    const played = Number(intro.querySelector('.intro__black')?.getAnimations()[0]?.currentTime ?? 0);
    timer = window.setTimeout(leave, LEAVE_AT - played);
  };

  const playFilm = (video: HTMLVideoElement) => {
    let started = false;
    const giveUp = () => {
      if (leaving || film !== video) return;
      if (started) return leave(); // broke or stalled halfway: end it instead of starting over
      film = null;
      clearTimeout(timer);
      video.pause();
      video.removeAttribute('src');
      video.remove();
      intro.querySelector<HTMLImageElement>('.intro__leaf')!.src = '/intro/leaf.svg';
      html.classList.remove('intro-film');
      delete html.dataset.film;
      playA();
    };
    const watch = () => {
      if (leaving || film !== video) return;
      if (!started && video.currentTime > 0) {
        started = true;
        clearTimeout(timer);
        timer = window.setTimeout(leave, STALL_MS);
      }
      if (video.currentTime < FILM.at) return void requestAnimationFrame(watch);
      video.pause();
      placeEmblem();
      clearTimeout(timer);
      timer = window.setTimeout(leave, HANDOFF_MS);
    };
    timer = window.setTimeout(giveUp, Math.max(0, START_MS - (performance.now() - Number(video.dataset.at))));
    video.addEventListener('error', giveUp);
    if (video.error) return giveUp();
    video.play().catch(giveUp); // autoplay refused, for example in a phone's low power mode
    watch();
  };

  if (film) playFilm(film);
  else playA();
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
