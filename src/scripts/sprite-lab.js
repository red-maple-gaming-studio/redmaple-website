// The Sprite Lab page: the party in the hero, and one player per scene card.
import { mountArmy, mountCamp, mountRoster } from './scenes/march.js';
import { mountDragon, mountFighters, mountParty } from './scenes/dragon.js';

const walkOf = (army) => army.getAnimations().find((a) => a.animationName === 'march');
/** Already on its way when the page opens, not a wait for the first unit at the edge. */
const midway = (army, at) => {
  const a = walkOf(army);
  if (a) a.currentTime = at * a.effect.getComputedTiming().duration;
};

const party = document.getElementById('party');
mountParty(party);
midway(party, 0.45);

// Small stills of the fight, by its own timeline (TL in scenes/dragon.js)
const MOMENTS = { walk: (t) => t.t1 - 1, fire: (t) => t.t1 + 2.2, slash: (t) => t.t1 + 3.55, win: (t) => t.tc + 1.4 };
document.querySelectorAll('[data-moment]').forEach((c) => mountDragon(c, { at: MOMENTS[c.dataset.moment] }));

/** The CSS-moved scenes, with the same controls as the dragon fight. */
function mountMarch(stage) {
  const army = stage.querySelector('.army');
  const camp = stage.querySelector('.camp');
  mountArmy(army);
  if (camp) mountCamp(camp);
  const walk = () => walkOf(army);
  midway(army, camp ? 0.3 : 0.5);
  return {
    replay() {
      const a = walk();
      if (a) a.currentTime = 0;
    },
    // A new duration keeps the elapsed time, so the army would jump: put it back at the same part of its walk.
    speed(v) {
      const at = walk()?.effect.getComputedTiming().progress ?? 0;
      army.style.setProperty('--spd', v);
      const a = walk();
      if (a) a.currentTime = at * a.effect.getComputedTiming().duration;
    },
    pixel(v) {
      [army, camp].forEach((el) => el?.style.setProperty('--px', v));
    },
  };
}

document.querySelectorAll('[data-scene]').forEach((card) => {
  const stage = card.querySelector('.scene__run');
  const canvas = stage.querySelector('canvas');
  const roster = card.querySelector('[data-roster]');
  if (canvas) mountFighters(roster);
  else mountRoster(roster, card.dataset.scene === 'camp');
  const scene = canvas ? mountDragon(canvas) : mountMarch(stage);
  const speed = card.querySelector('[data-speed]');
  const pixel = card.querySelector('[data-pixel]');
  // The gold part of the slider's line
  const fill = (el) => el.style.setProperty('--at', (el.value - el.min) / (el.max - el.min));
  const setSpeed = () => {
    fill(speed);
    scene.speed(Number(speed.value));
    card.querySelector('[data-speed-out]').textContent = `${Number(speed.value)}x`;
  };
  let shown = 2;
  const setPixel = () => {
    const v = Number(pixel.value);
    fill(pixel);
    card.querySelector('[data-pixel-out]').textContent = `${v}x`;
    if (v !== shown) scene.pixel(v);
    shown = v;
  };
  speed.addEventListener('input', setSpeed);
  pixel.addEventListener('input', setPixel);
  card.querySelector('[data-replay]').addEventListener('click', () => scene.replay());

  // On narrow stages the biggest pixels leave the party and the dragon no room, so that slider stops at 2.
  const fit = () => {
    if (!stage.clientWidth || !canvas) return;
    pixel.max = stage.clientWidth < 480 ? 2 : 3;
    setPixel();
  };
  setPixel();
  fit();
  fill(speed);
  // Browsers bring slider values back after a reload.
  if (speed.value !== '1') setSpeed();
  new ResizeObserver(fit).observe(stage);
});
