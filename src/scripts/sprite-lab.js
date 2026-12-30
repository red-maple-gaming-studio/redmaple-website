// The Sprite Lab page: the party in the hero, and one player per scene card.
import { mountArmy, mountCamp } from './scenes/march.js';
import { mountDragon, mountParty } from './scenes/dragon.js';

mountParty(document.getElementById('party'));

/** The CSS-moved scenes, with the same controls as the dragon fight. */
function mountMarch(stage) {
  const army = stage.querySelector('.army');
  const camp = stage.querySelector('.camp');
  mountArmy(army);
  if (camp) mountCamp(camp);
  const walk = () => army.getAnimations().find((a) => a.animationName === 'march');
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
  const stage = card.querySelector('.scene__stage');
  const canvas = stage.querySelector('canvas');
  const scene = canvas ? mountDragon(canvas) : mountMarch(stage);
  const speed = card.querySelector('[data-speed]');
  const pixel = card.querySelector('[data-pixel]');
  const setSpeed = () => {
    scene.speed(Number(speed.value));
    card.querySelector('[data-speed-out]').textContent = `${Number(speed.value)}x`;
  };
  let shown = 2;
  const setPixel = () => {
    const v = Number(pixel.value);
    card.querySelector('[data-pixel-out]').textContent = `${v}x`;
    if (v !== shown) scene.pixel(v);
    shown = v;
  };
  speed.addEventListener('input', setSpeed);
  pixel.addEventListener('input', setPixel);
  card.querySelector('[data-replay]').addEventListener('click', () => scene.replay());

  // On narrow stages the biggest pixels leave the party and the dragon no room, so the slider stops at 2.
  const fit = () => {
    if (!stage.clientWidth) return;
    pixel.max = stage.clientWidth < 480 ? 2 : 3;
    setPixel();
  };
  fit();
  // Browsers bring slider values back after a reload.
  if (speed.value !== '1') setSpeed();
  new ResizeObserver(fit).observe(stage);
});
