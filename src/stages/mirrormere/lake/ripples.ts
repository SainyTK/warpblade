import { GROUND } from "../../../constants/stage";
import { ellipseRing, place } from "../../../engine/frame";
import { eachHero } from "../../../game/coopHooks";
import { kindOf } from "../../../game/enemies/kinds";
import { game, hero } from "../../../game/state";
import { inView } from "../../../utils/views";
import { SILVER } from "../colors";

const RIPPLE = { life: 0.9, grow: 17, flat: 0.15, every: 0.2, moving: 12, most: 40 } as const;

interface Ripple {
  x: number;
  t: number;
}

let ripples: Ripple[] = [];
let next = 0;

export function resetRipples(): void {
  ripples = [];
  next = 0;
}

const onWater = (y: number): boolean => y >= GROUND - 0.5;

export function stirWater(x: number): void {
  ripples.push({ x, t: 0 });
}

export function updateRipples(dt: number): void {
  for (const ripple of ripples) {
    ripple.t += dt;
  }
  ripples = ripples.filter((ripple) => ripple.t < RIPPLE.life).slice(-RIPPLE.most);
  next -= dt;
  if (next > 0) {
    return;
  }
  next = RIPPLE.every;
  for (const e of game.enemies) {
    if (!kindOf(e.type).flies && onWater(e.y) && Math.abs(e.vx) > RIPPLE.moving) {
      stirWater(e.x);
    }
  }
  eachHero(() => {
    if (onWater(hero.y) && Math.abs(hero.vx) > RIPPLE.moving) {
      stirWater(hero.x);
    }
  });
}

export function drawRipples(cameraX: number): void {
  place();
  for (const { x, t } of ripples) {
    if (!inView(cameraX, x, RIPPLE.grow)) {
      continue;
    }
    const u = t / RIPPLE.life;
    const r = 3 + RIPPLE.grow * u;
    ellipseRing(x, GROUND + 3, r, r * RIPPLE.flat + 0.6, SILVER[3], 0.55 * (1 - u));
  }
}
