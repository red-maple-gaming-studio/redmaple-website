// The dragon on the D of the Project Dragon slide (components/DragonTitle.astro). Nothing loads before the studio intro is over.
// The still comes first and stays with reduced motion, in Safari and every iPhone browser (no transparency in VP9 there, only a black box),
// and when the loop fails. The loop plays only while its slide shows and is on screen.
const box = document.querySelector<HTMLElement>('[data-dragon-d]');
const slide = box?.closest<HTMLElement>('[data-slide]');
const slider = box?.closest<HTMLElement>('[data-slider]');

if (box && slide && slider) {
  const { still, loop } = box.dataset;
  // The golden letter is 111 px tall in the 1x files and 222 px in the 2x ones: the smallest that covers this screen's pixels stays sharpest.
  const size = box.getBoundingClientRect().height * devicePixelRatio <= 111 ? '1x' : '2x';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const safari = navigator.vendor.startsWith('Apple');

  // The frame's top right corner is empty: anything solid there means the browser dropped the transparency.
  const isClear = (video: HTMLVideoElement) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.drawImage(video, video.videoWidth - 9, 1, 8, 8, 0, 0, 1, 1);
    return ctx.getImageData(0, 0, 1, 1).data[3] < 128;
  };

  const addLoop = () => {
    const video = document.createElement('video');
    video.muted = video.loop = video.playsInline = true;
    video.setAttribute('muted', '');
    video.preload = 'auto';
    video.tabIndex = -1;
    let dead = false;
    let inView = false;
    const drop = () => {
      dead = true;
      box.classList.remove('is-live');
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
      changes.disconnect();
      view.disconnect();
      calm.removeEventListener('change', drop);
    };
    const update = () => {
      if (dead) return;
      // is-out: the slide is still fading away
      if (inView && (slide.classList.contains('is-on') || slide.classList.contains('is-out'))) {
        if (video.paused) video.play().catch(() => {}); // refused, or paused again at once: the still or the last frame stays
      } else video.pause();
    };
    const changes = new MutationObserver(update);
    const view = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    video.addEventListener('playing', () => {
      if (dead || box.classList.contains('is-live')) return;
      if (isClear(video)) box.classList.add('is-live');
      else drop();
    });
    video.addEventListener('error', () => !dead && drop());
    calm.addEventListener('change', drop);
    video.src = `${loop}${size}.webm`;
    box.append(video);
    changes.observe(slide, { attributeFilter: ['class'] });
    view.observe(slider);
  };

  const load = () => {
    // Test look ?dtitle=plain: phones keep the plain letter and load nothing, until the window grows.
    const phone = matchMedia('(max-width: 720px)');
    if (document.documentElement.dataset.dtitle === 'plain' && phone.matches) return void phone.addEventListener('change', load, { once: true });
    const img = new Image();
    img.alt = '';
    img.fetchPriority = 'high';
    // The loop waits for the still, so on a slow line the name is whole as early as it can be.
    const next = () => {
      if (!calm.matches && !safari) addLoop();
    };
    img.addEventListener('load', () => {
      box.classList.add('has-still');
      next();
    });
    img.addEventListener('error', () => {
      img.remove();
      next();
    });
    img.src = `${still}${size}.png`;
    box.append(img);
  };
  // scripts/slider.ts adds is-ready when the slider starts.
  if (slider.classList.contains('is-ready')) load();
  else {
    const ready = new MutationObserver(() => {
      if (!slider.classList.contains('is-ready')) return;
      ready.disconnect();
      load();
    });
    ready.observe(slider, { attributeFilter: ['class'] });
  }
}
