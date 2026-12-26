// Project Dragon's intro film over the hero, on every visit until someone presses Skip. Ends, is skipped (button or Esc) or fails: fades into the hero.
// With reduced motion the film never runs: its poster shows for a moment, then the hero.
import { rememberSkip } from './skip-intro';

const box = document.querySelector<HTMLElement>('[data-gintro]');
const video = box?.querySelector('video');
if (box && video) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    video.pause();
    box.classList.add('is-out');
    setTimeout(() => box.remove(), calm ? 0 : 400);
  };
  // Never leave a stuck picture: a still for reduced motion, or a film that has not started in time.
  const timer = window.setTimeout(finish, calm ? 1800 : 8000);
  video.addEventListener('ended', finish);
  video.addEventListener('error', finish);
  const skip = () => {
    if (over) return;
    rememberSkip('rm-skip-intro-project-dragon');
    finish();
  };
  box.querySelector('[data-gintro-skip]')?.addEventListener('click', skip);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.querySelector('[data-studio-sheet]')?.hasAttribute('hidden')) skip();
  });
  if (video.error || (calm && !video.poster)) finish();
  else if (!calm) {
    video.muted = true;
    video.addEventListener('playing', () => clearTimeout(timer), { once: true });
    video.play().catch(finish);
  }
}
