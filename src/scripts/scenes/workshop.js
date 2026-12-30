// The Sprite Lab hero, "Drawing comes alive": a quill draws the knight on the map, he lifts off the paper and jumps down to the party as an 8-bit hero.
// All in the art's own pixels (1536 x 1024). The party, the dashed line and the timing of the loop are in scripts/lab-hero.js.
export const ART_W = 1536, ART_H = 1024, T = 10; // T: the cloud's round, in seconds
const KN = { x: 958, y: 603, w: 128, h: 77 };          // knight drawing on the map
const QUILL_REST = { x: 1092, y: 669 };                 // quill tip at rest
const QUILL_TIP = { x: 12, y: 180 };                    // tip inside quill.png

const C = { sk: '#f2c79b', sk2: '#c98f62', eye: '#1b1420', hel: '#a7b0c2', hel2: '#6c7590', red: '#c8312b', red2: '#8e1f1c', gold: '#e8bf4f', brn: '#7a4a25', brn2: '#4f2f17', pant: '#3b3550', boot: '#241c22', wood: '#9b6a3a', steel: '#d8dde8', blue: '#3567c8', blue2: '#24448a', grn: '#4f8a3a', wht: '#f1ece0' };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * clamp(k, 0, 1);
const ease = k => { k = clamp(k, 0, 1); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** The knight's story, in seconds: he is on the line at LANDED, and CHEER is the party's. */
export const LANDED = 5.65, CHEER = 5.85, SWORD = [6.35, 7.45], STORY = 7.8;

/** land: where his feet come down. sprite(sheet, frame, x, y): draws an 8-bit hero with his feet there. Both in art pixels. */
export function create(assets, makeCanvas, { land, sprite }) {
  // ---- 8-bit hero sprites (same drawing code as the kit party) ----
  function sheet(fw, h, n, draw) {
    const c = makeCanvas(fw * n, h), g = c.getContext('2d');
    for (let f = 0; f < n; f++) { const p = (x, y, w, hh, col) => { g.fillStyle = C[col] || col; g.fillRect(f * fw + x, y, w, hh); }; draw(p, f); }
    return c;
  }
  const LEG = [[4, 9], [6, 7], [9, 4], [7, 6]];
  function man(p, f, o) {
    const y = (f % 2) ? 1 : 0, [a, c] = LEG[f];
    p(a, 24, 2, 4, o.pant2 || '#2a253b'); p(a - (f == 0 ? 1 : 0), 28, 3, 2, 'boot');
    p(c, 24, 2, 4, o.pant || 'pant'); p(c, 28, 3, 2, 'boot');
    o.back && o.back(p, y);
    p(5, 16 - y, 6, 8, o.tun); p(5, 22 - y, 6, 1, 'brn2'); p(5, 16 - y, 1, 7, o.tun2);
    p(6, 11 - y, 5, 5, 'sk'); p(10, 13 - y, 1, 1, 'eye'); p(6, 15 - y, 5, 1, 'sk2');
    o.hat && o.hat(p, y);
    if (o.up && f == 1) { p(9, 12 - y, 2, 5, o.tun2); p(9, 10 - y, 2, 2, 'sk'); }
    else { const sw = [2, 0, -2, 0][f]; p(8 + Math.sign(sw), 17 - y, 2, 4, o.tun2); p(8 + sw, 21 - y, 2, 2, 'sk'); }
    o.gear && o.gear(p, y, f);
  }
  const helm = (p, y) => { p(5, 9 - y, 7, 3, 'hel'); p(5, 11 - y, 2, 1, 'hel2'); p(11, 11 - y, 1, 1, 'hel2'); };
  // the knight from the map, as an 8-bit sprite: steel armour, red cape, sword
  const KNIGHT = { tun: 'hel', tun2: 'hel2', pant: 'hel2', hat: helm,
    back: (p, y) => { p(2, 15 - y, 4, 9, 'red'); p(1, 20 - y, 2, 5, 'red2'); p(3, 15 - y, 1, 2, 'red2'); },
    gear: (p, y) => { p(12, 10 - y, 1, 10, 'steel'); p(11, 20 - y, 3, 1, 'gold'); p(12, 21 - y, 1, 2, 'brn2'); } };
  const KNIGHT_UP = Object.assign({}, KNIGHT, { up: true, gear: (p, y) => { p(10, 1 - y, 1, 9, 'steel'); p(9, 9 - y, 3, 1, 'gold'); p(10, 10 - y, 1, 1, 'brn2'); } });
  const knightSheet = sheet(16, 30, 4, (p, f) => man(p, f, KNIGHT));
  const knightUp = sheet(16, 30, 4, (p, f) => man(p, f, KNIGHT_UP));

  // ---- ink reveal for the drawing ----
  const ink = assets.knightInk, col = assets.knightCut;
  const inkSrc = makeCanvas(KN.w, KN.h); inkSrc.getContext('2d').drawImage(ink, 0, 0);
  const inkData = inkSrc.getContext('2d').getImageData(0, 0, KN.w, KN.h);
  const BAND = 8, NB = Math.ceil(KN.h / BAND);
  const order = new Float32Array(KN.w * KN.h);
  for (let y = 0; y < KN.h; y++) for (let x = 0; x < KN.w; x++) {
    const b = Math.floor(y / BAND), fx = x / KN.w;
    order[y * KN.w + x] = (b + (b % 2 ? 1 - fx : fx)) / NB + (rnd(x * 7 + y * 13) - 0.5) * 0.012;
  }
  const revCanvas = makeCanvas(KN.w, KN.h), revCtx = revCanvas.getContext('2d');
  const revData = revCtx.createImageData(KN.w, KN.h);
  let lastP = -1;
  function reveal(p) {
    if (p === lastP) return revCanvas;
    lastP = p;
    const s = inkData.data, d = revData.data;
    for (let i = 0; i < order.length; i++) {
      const on = order[i] < p; const j = i * 4;
      d[j] = s[j]; d[j + 1] = s[j + 1]; d[j + 2] = s[j + 2]; d[j + 3] = on ? s[j + 3] : 0;
    }
    revCtx.putImageData(revData, 0, 0);
    return revCanvas;
  }
  function tipAt(p) {
    const q = clamp(p, 0, 0.9999) * NB, b = Math.floor(q), fx = q - b;
    const x = KN.x + (b % 2 ? 1 - fx : fx) * KN.w, y = KN.y + (b + 0.6) * BAND;
    return { x, y: y + Math.sin(q * 19) * 2 };
  }

  // ---- helpers ----
  function px(g, x, y, s, color, a) { g.globalAlpha = a == null ? 1 : a; g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), s, s); g.globalAlpha = 1; }
  function glow(g, x, y, r, a, color) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color.replace('A', a.toFixed(3))); gr.addColorStop(1, color.replace('A', '0'));
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  }
  function quill(g, x, y, lift) {
    // small shadow on the paper while the quill is lifted
    if (lift > 0) { g.save(); g.globalAlpha = 0.18 * Math.min(1, lift / 10); g.fillStyle = '#3a1a08'; g.beginPath(); g.ellipse(x + 40 + lift * 0.6, y - 30 + lift * 0.4, 60, 9, -0.75, 0, Math.PI * 2); g.fill(); g.restore(); }
    g.save(); g.imageSmoothingEnabled = false; g.drawImage(assets.quill, Math.round(x - QUILL_TIP.x), Math.round(y - QUILL_TIP.y - lift)); g.restore();
  }
  function sparkle(g, x, y, k, n, spread, seed) {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + rnd(seed + i) * 0.6, r = k * spread * (0.6 + rnd(seed + i * 3) * 0.6);
      const s = rnd(seed + i * 5) > 0.5 ? 6 : 4;
      px(g, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8 - k * 10, s, i % 3 == 0 ? '#fff3c0' : (i % 3 == 1 ? C.gold : '#ffffff'), 1 - k);
    }
  }

  // ---- ambient ----
  function ambient(g, t) {
    // cloud passes the moon (clipped to the window glass)
    g.save(); g.beginPath(); g.rect(1296, 52, 160, 360); g.clip();
    const cx = lerp(1230, 1530, (t % T) / T), cy = 128;
    g.globalAlpha = 0.85; g.fillStyle = '#2a2450';
    [[0, 0, 60, 12], [12, -9, 36, 9], [-15, 9, 84, 9], [24, 18, 45, 6]].forEach(r => g.fillRect(Math.round(cx + r[0]), cy + r[1], r[2], r[3]));
    g.fillStyle = '#4a4080'; g.fillRect(Math.round(cx + 12), cy - 9, 30, 3); g.fillRect(Math.round(cx), cy, 51, 3);
    g.restore();
    // flipbook: the frame strip on the wall plays, one cell lit at a time
    const cell = Math.floor(t * 6) % 6, x0 = 773 + cell * 69.5;
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,220,140,0.16)'; g.fillRect(Math.round(x0), 276, 66, 92); g.restore();
    g.strokeStyle = C.gold; g.lineWidth = 3; g.strokeRect(Math.round(x0) + 1.5, 277.5, 63, 89);
    // candle and lantern flicker
    const f1 = 0.55 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7.3) + 0.15 * rnd(Math.floor(t * 12));
    glow(g, 806, 440, 70, 0.35 * f1, 'rgba(255,170,60,A)');
    const f2 = 0.6 + 0.2 * Math.sin(t * 17 + 1) * Math.sin(t * 5.1) + 0.15 * rnd(Math.floor(t * 10) + 50);
    glow(g, 1300, 520, 120, 0.28 * f2, 'rgba(255,160,50,A)');
    // twinkles beside the party
    [[1037, 830], [1095, 792], [1152, 860]].forEach((s, i) => { const k = (t * 0.8 + i * 0.33) % 1; if (k < 0.5) { const a = Math.sin(k * 2 * Math.PI); px(g, s[0], s[1], 8, C.gold, a); px(g, s[0] - 6, s[1] + 2, 4, C.gold, a * 0.6); px(g, s[0] + 10, s[1] + 2, 4, C.gold, a * 0.6); } });
  }

  /** The room: the art, the candle, the lantern, the cloud, the strip on the wall. t runs on through the loops. */
  function room(g, t) {
    g.imageSmoothingEnabled = true;
    g.drawImage(assets.art, 0, 0, ART_W, ART_H);
    ambient(g, t);
  }

  /** The knight and the quill, s seconds after the party has stopped. Before and after the story only the quill, at rest. */
  function story(g, s) {
    const QUILL0 = 0.3, DRAW0 = 0.9, DRAW1 = 3.3, COL0 = 3.5, COL1 = 4.1, LIFT0 = 4.1, JUMP0 = 4.75;

    // knight on the map
    if (s >= DRAW0 && s < LIFT0) {
      const p = clamp((s - DRAW0) / (DRAW1 - DRAW0), 0, 1);
      g.imageSmoothingEnabled = false;
      g.drawImage(reveal(p), KN.x, KN.y);
      if (s >= COL0) { g.save(); g.globalAlpha = ease((s - COL0) / (COL1 - COL0)); g.drawImage(col, KN.x, KN.y); g.restore(); sparkle(g, KN.x + 64, KN.y + 38, clamp((s - COL0) / 0.6, 0, 1), 14, 80, 7); }
    }
    let drawn = null, hero = null; // the drawing in the air, then the 8-bit knight
    if (s >= LIFT0 && s < JUMP0) {
      const k = (s - LIFT0) / (JUMP0 - LIFT0);
      const hop = Math.abs(Math.sin(k * Math.PI * 2)) * 14;
      // paper shadow where he stood
      g.save(); g.globalAlpha = 0.22; g.fillStyle = '#5a2a0c'; g.beginPath(); g.ellipse(KN.x + 60, KN.y + KN.h - 2, 46 - hop, 7, 0, 0, Math.PI * 2); g.fill(); g.restore();
      drawn = [KN.x, KN.y - 6 - hop];
    }
    if (s >= JUMP0 && s < LANDED) {
      const k = (s - JUMP0) / (LANDED - JUMP0);
      const sx = KN.x + KN.w / 2, sy = KN.y + KN.h - 6;
      const x = lerp(sx, land.x, k), y = lerp(sy, land.y, k * k) - Math.sin(k * Math.PI) * 120;
      if (k < 0.45) drawn = [x - KN.w / 2, y - KN.h];
      else hero = [x, y];
      if (k >= 0.4 && k < 0.75) sparkle(g, lerp(sx, land.x, 0.45), lerp(sy, land.y, 0.2) - Math.sin(0.45 * Math.PI) * 120 - 40, (k - 0.4) / 0.35, 18, 110, 31);
    }

    // quill
    let qx = QUILL_REST.x, qy = QUILL_REST.y, lift = 0;
    if (s >= QUILL0 && s < DRAW0) { const k = ease((s - QUILL0) / (DRAW0 - QUILL0)), e = tipAt(0); qx = lerp(QUILL_REST.x, e.x, k); qy = lerp(QUILL_REST.y, e.y, k); lift = Math.sin(k * Math.PI) * 30; }
    else if (s >= DRAW0 && s < DRAW1) { const p = (s - DRAW0) / (DRAW1 - DRAW0), e = tipAt(p); qx = e.x; qy = e.y; lift = (Math.floor(p * NB * 2) % 2) ? 2 : 0; }
    else if (s >= DRAW1 && s < DRAW1 + 0.6) { const k = ease((s - DRAW1) / 0.6), e = tipAt(0.9999); qx = lerp(e.x, QUILL_REST.x, k); qy = lerp(e.y, QUILL_REST.y, k); lift = Math.sin(k * Math.PI) * 40; }

    // the drawn knight is behind the quill
    if (drawn) { g.save(); g.imageSmoothingEnabled = false; g.drawImage(col, Math.round(drawn[0]), Math.round(drawn[1])); g.restore(); }
    quill(g, qx, qy, lift);
    if (hero) sprite(knightSheet, 1, hero[0], hero[1]);
    if (s >= LANDED && s < LANDED + 0.25) { // landing dust
      const k = (s - LANDED) / 0.25;
      for (let i = 0; i < 6; i++) px(g, land.x + (i < 3 ? -1 : 1) * (30 + k * 50 + (i % 3) * 14), land.y - 8 - (i % 3) * 8 - k * 10, 6, '#d9c7a0', 1 - k);
    }
  }
  return { room, story, knight: knightSheet, knightUp };
}
