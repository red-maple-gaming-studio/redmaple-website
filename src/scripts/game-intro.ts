// The intro film over a page (components/FilmIntro.astro: Project Dragon, Sprite Lab), on every visit. Ends, is skipped (button or Esc) or fails: fades into the page.
// Phones and other tall screens get the square cut, so the whole logo and title show; only the chosen file is downloaded.
// A ring turns until the film can play through; a film that is not loaded after 5 s is dropped and the page shows.
// With reduced motion the film never runs or loads: its poster shows for a moment, then the page.
// The page cannot scroll until then: html.gintro-on, set beside the film in the page (components/ScrollLock.astro).
const box = document.querySelector<HTMLElement>('[data-gintro]');
const video = box?.querySelector('video');
if (box && video) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { src, poster, squareSrc, squarePoster } = video.dataset;
  const square = !!squareSrc && matchMedia('(max-width: 700px), (max-aspect-ratio: 4/5)').matches;
  box.classList.toggle('is-square', square);
  if (calm) video.poster = (square ? squarePoster : poster) ?? '';
  let over = false;
  let loaded = false;
  const finish = () => {
    if (over) return;
    over = true;
    document.documentElement.classList.remove('gintro-on');
    clearTimeout(timer);
    video.pause();
    if (!calm && !loaded) {
      // Without its src the browser stops downloading the film.
      video.removeAttribute('src');
      video.load();
    }
    box.classList.add('is-out');
    setTimeout(() => box.remove(), calm ? 0 : 400);
  };
  // A still for reduced motion, or a film that is not loaded in time.
  let timer = window.setTimeout(finish, calm ? 1800 : 5000);
  video.addEventListener('ended', finish);
  video.addEventListener('error', finish);
  box.querySelector('[data-gintro-skip]')?.addEventListener('click', finish);
  document.addEventListener('keydown', (e) => {
    // An open studio menu takes the first Esc. On Sprite Lab the film covers the menu badge.
    if (e.key === 'Escape' && !document.querySelector('[data-studio-sheet]:not([hidden])')) finish();
  });
  if (calm && !video.poster) finish();
  else if (!calm) {
    video.muted = true;
    const start = () => {
      if (loaded || over) return;
      loaded = true;
      clearTimeout(timer);
      if (video.currentTime > 0) {
        video.pause();
        video.currentTime = 0;
      }
      box.classList.add('is-ready');
      timer = window.setTimeout(() => video.play().catch(finish), 250); // once the ring has faded
    };
    video.addEventListener('canplaythrough', start);
    // A browser may stop after the first bytes until the film plays (phones): play it, still hidden, so it goes on loading.
    const wake = () => {
      if (!loaded && !over && video.readyState < 4) video.play().catch(finish);
    };
    video.addEventListener('suspend', wake, { once: true });
    video.src = (square ? squareSrc : src)!;
  }
}
