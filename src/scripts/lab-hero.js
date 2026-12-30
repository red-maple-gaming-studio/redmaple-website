// The Sprite Lab hero, one story in a loop: the party of four walks in along the dashed line and stops under the desk,
// the quill draws a knight who jumps down beside them (scenes/workshop.js), and all five walk on and off the screen.
// Its place on the page and the line: .slab-hero__art in styles/sprite-lab.css.
import { P } from './scenes/dragon.js';
import { create, ART_W, ART_H, LANDED, CHEER, SWORD, STORY } from './scenes/workshop.js';

const ARRIVE = 5.2; // seconds until the party stops under the desk. It sets the walking speed: about 100 px a second on a computer, 50 on a phone.
const PAUSE = 1; // seconds with nobody on the road
const newCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const load = async (src) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

/** Shows the empty road and the workshop, standing still. play() starts the loop; with reduced motion it is one still of all five. */
export function mountLabHero(canvas) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 767px)');
  const g = canvas.getContext('2d');
  let assets;
  let scene;
  let L; // sizes and times for this width, in CSS pixels and seconds
  let time = 0; // seconds played
  let last = 0; // the time of the frame before, 0 after a pause
  let frame = 0;
  let playing = false;
  let seen = false;

  // An 8-bit hero with his feet's middle at x, y (CSS pixels), on whole screen pixels so that he stays sharp.
  const hero = (sheet, f, x, y) => {
    const { dpr, px } = L;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(sheet, f * 16, 0, 16, 30, Math.round((x - 8 * px) * dpr), Math.round((y - 30 * px) * dpr), 16 * px * dpr, 30 * px * dpr);
    g.restore();
  };

  const paint = () => {
    const { dpr, k, left, px, slot, foot, stop, speed, total } = L;
    const t = time % total;
    const s = calm ? STORY : t - ARRIVE; // seconds after the party has stopped
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(k * dpr, 0, 0, k * dpr, left * dpr, 0);
    scene.room(g, time);
    scene.story(g, s);
    const walking = !calm && (s < 0 || s >= STORY);
    const x = calm ? stop : s < 0 ? stop + s * speed : stop + Math.max(0, s - STORY) * speed;
    const step = walking ? Math.floor(t / 0.15) % 4 : 1;
    const cheer = s >= CHEER && s < CHEER + 1.4;
    P.forEach((u, i) => {
      const hop = cheer ? Math.round(Math.max(0, Math.sin((s - CHEER) * 9 - i * 0.7)) * 3) * px : 0;
      hero(u.s, step, x + i * slot, foot - hop);
    });
    if (s >= LANDED) hero(s >= SWORD[0] && s < SWORD[1] ? scene.knightUp : scene.knight, step, x + 4 * slot, foot);
  };

  // The art at its size on the screen, with its left, bottom and (phones) top edges melting away.
  const meltedArt = () => {
    const { dpr, k, left } = L;
    const c = newCanvas(Math.round(ART_W * k * dpr), Math.round(ART_H * k * dpr));
    const m = c.getContext('2d');
    m.imageSmoothingQuality = 'high';
    m.drawImage(assets.art, 0, 0, c.width, c.height);
    m.globalCompositeOperation = 'destination-in';
    m.scale(c.width / ART_W, c.height / ART_H);
    const melt = (w, h, ...stops) => {
      const fade = m.createLinearGradient(0, 0, w, h);
      stops.forEach(([at, a]) => fade.addColorStop(at / (w || h), `rgba(0,0,0,${a})`));
      m.fillStyle = fade;
      m.fillRect(0, 0, ART_W, ART_H);
    };
    const cut = Math.max(0, -left / k); // art pixels hidden on the left
    const more = phone.matches ? 0 : Math.max(0, 800 - canvas.clientWidth) * 1.6; // tablets: the text lies over the art
    melt(ART_W, 0, [Math.max(187, cut + 50 + more / 2), 0], [Math.max(717, cut + 380 + more), 1]);
    if (phone.matches) melt(0, ART_H, [0, 0], [164, 1], [717, 1], [993, 0]);
    else melt(0, ART_H, [594, 1], [993, 0]);
    return c;
  };

  let drawn = '';
  const layout = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const key = [w, h, dpr].join();
    if (!assets || !w || key === drawn) return;
    drawn = key;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const small = phone.matches;
    const k = h / ART_H; // CSS pixels per art pixel
    // The art is wider than its box: this much goes past the right edge, more on narrow screens to keep the mage in view.
    const over = small ? 36 : 86 + (800 - w) * 0.283;
    const left = w + over - ART_W * k;
    const px = small ? 2 : 4;
    const slot = 16 * px + (small ? 8 : 12);
    const foot = small ? 280 : 633; // the feet cover the dashed line
    const landX = Math.round(left + 1018 * k); // under the drawing: the knight's place, and the party stops to its left
    const stop = landX - 4 * slot;
    const army = 3 * slot + 16 * px;
    const speed = (stop + army - 8 * px) / ARRIVE;
    const leave = (w + 8 * px - stop) / speed;
    L = { dpr, k, left, px, slot, foot, stop, speed, total: ARRIVE + STORY + leave + PAUSE };
    scene = create({ ...assets, art: meltedArt() }, newCanvas, {
      land: { x: (landX - left) / k, y: foot / k },
      sprite: (sheet, f, x, y) => hero(sheet, f, left + x * k, y * k),
    });
    paint();
  };

  const tick = (now) => {
    if (last) time += (now - last) / 1000;
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  };
  // Runs only while it can be seen, and goes on from where it stopped.
  const update = () => {
    const run = playing && !calm && !!scene && seen && !document.hidden;
    if (run === !!frame) return;
    if (!run) cancelAnimationFrame(frame);
    last = 0;
    frame = run ? requestAnimationFrame(tick) : 0;
  };

  Promise.all(['workshop-clean.webp', 'knight-ink.png', 'knight-cut.png', 'quill.png'].map((name) => load(`/sprite-lab/${name}`)))
    .then(([art, knightInk, knightCut, quill]) => {
      assets = { art, knightInk, knightCut, quill };
      layout();
      new ResizeObserver(layout).observe(canvas);
      update();
    })
    .catch(() => {}); // a picture is missing: the hero stays plain wine
  new IntersectionObserver((e) => {
    seen = e[e.length - 1].isIntersecting;
    update();
  }).observe(canvas);
  document.addEventListener('visibilitychange', update);

  return {
    play() {
      playing = true;
      update();
    },
  };
}
