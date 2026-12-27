// Project Dragon's intro film over the hero, on every visit. Ends, is skipped (button or Esc) or fails: fades into the hero.
// Phones and other tall screens get the square cut, so the whole logo and title show; only the chosen file is downloaded.
// With reduced motion the film never runs or loads: its poster shows for a moment, then the hero.
const box = document.querySelector<HTMLElement>('[data-gintro]');
const video = box?.querySelector('video');
if (box && video) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { src, poster, squareSrc, squarePoster } = video.dataset;
  const square = !!squareSrc && matchMedia('(max-width: 700px), (max-aspect-ratio: 4/5)').matches;
  box.classList.toggle('is-square', square);
  video.poster = (square ? squarePoster : poster) ?? '';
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
  box.querySelector('[data-gintro-skip]')?.addEventListener('click', finish);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.querySelector('[data-studio-sheet]')?.hasAttribute('hidden')) finish();
  });
  if (calm && !video.poster) finish();
  else if (!calm) {
    video.muted = true;
    video.addEventListener('playing', () => clearTimeout(timer), { once: true });
    video.src = (square ? squareSrc : src)!;
    video.play().catch(finish);
  }
}
