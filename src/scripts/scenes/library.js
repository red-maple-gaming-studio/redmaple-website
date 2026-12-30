// The library scene (Figma S21c): the API header (components/kit/ApiLibrary.astro) and Sprite Lab.
// A librarian on a rolling ladder stops at three of five shelves, climbs, reads a book and puts it back; an owl flies across.
import TICKS from './library-timeline.json';

const W = 180;
const H = 70;
const TICK = 100; // ms: 10 frames a second, 340 ticks a loop
const STILL = 34; // reading: the picture with reduced motion
const LADDER_Y = 26;
const SLOT = '#24192a'; // the shelf behind a book that was taken out
const SHEET = '/kit/scenes/library.png';
/** x, y, width, height on the sheet. */
const SPRITES = {
  bg: [0, 0, 180, 70],
  ladder: [0, 72, 10, 40],
  hold: [12, 72, 14, 18],
  climb0: [28, 72, 14, 18],
  climb1: [44, 72, 14, 18],
  reach: [60, 72, 14, 18],
  read0: [76, 72, 14, 18],
  read1: [92, 72, 14, 18],
  back: [108, 72, 3, 9],
  owl0: [113, 72, 12, 9],
  owl1: [127, 72, 12, 9],
  owl2: [141, 72, 12, 9],
};

/** Plays the loop on a 180 x 70 canvas; its size on the page is up to the CSS. It rests in a hidden tab and off screen. */
export function mountLibrary(canvas) {
  const g = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dust = Array.from({ length: 5 }, (_, i) => ({ x: 20 + i * 33, y: H - 6 - ((i * 9) % 40), v: 0.15 + i * 0.04 }));
  const sheet = new Image();
  let t = calm ? STILL : 0;
  let speed = 1;
  let timer = 0;
  let seen = false;

  const sprite = (name, x, y) => {
    const [sx, sy, w, h] = SPRITES[name];
    g.drawImage(sheet, sx, sy, w, h, x, y, w, h);
  };
  const draw = () => {
    // ladder x, librarian y, pose, empty slot [x, y, w, h], book in hand [sheet x, y, w, h, x, y], owl [x, y, frame]
    const [x, y, pose, slot, book, owl] = TICKS[t];
    g.clearRect(0, 0, W, H);
    sprite('bg', 0, 0);
    if (slot) {
      g.fillStyle = SLOT;
      g.fillRect(...slot);
    }
    sprite('ladder', x, LADDER_Y);
    sprite(pose, x - 2, y);
    if (book) g.drawImage(sheet, ...book.slice(0, 4), book[4], book[5], book[2], book[3]);
    if (owl) sprite(`owl${owl[2]}`, owl[0], owl[1]);
    g.fillStyle = 'rgba(244, 233, 216, 0.55)';
    const rise = H - 14;
    for (const d of dust) {
      const up = ((((d.y - t * d.v) % rise) + rise) % rise) + 4;
      g.fillRect(Math.round(d.x + Math.sin((t + d.x) / 9) * 2), Math.round(up), 1, 1);
    }
  };
  const run = () => {
    clearInterval(timer);
    if (calm || !seen || document.hidden) return;
    timer = setInterval(() => {
      t = (t + 1) % TICKS.length;
      draw();
    }, TICK / speed);
  };

  sheet.onload = () => {
    draw();
    new IntersectionObserver((e) => {
      seen = e[e.length - 1].isIntersecting;
      run();
    }).observe(canvas);
    document.addEventListener('visibilitychange', run);
  };
  sheet.src = SHEET;
  return {
    replay() {
      t = calm ? STILL : 0;
      if (sheet.complete) draw();
      run();
    },
    speed(v) {
      speed = v;
      run();
    },
    pixel(v) {
      canvas.style.setProperty('--px', v);
    },
  };
}

/** Sprite Lab: the sprites of the scene, side by side. */
export function mountLibrarySprites(row) {
  ['bg', 'ladder', 'hold', 'climb0', 'climb1', 'reach', 'read0', 'read1', 'owl0', 'owl1', 'owl2'].forEach((name) => {
    const [x, y, w, h] = SPRITES[name];
    const el = document.createElement('i');
    el.style.cssText = `width:${w * 2}px;height:${h * 2}px;background:url(${SHEET}) ${-x * 2}px ${-y * 2}px / 360px auto;image-rendering:pixelated`;
    row.append(el);
  });
}
