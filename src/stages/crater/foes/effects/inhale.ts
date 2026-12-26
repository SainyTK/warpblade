import { GROUND } from "../../../../constants/stage";
import { disc, ellipseRing, glow, glowLine, hairline, place } from "../../../../engine/frame";
import { eachStanding } from "../../../../game/coopHooks";
import { asFoe } from "../../../../game/foeFx";
import { game, hero, lights } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { Effect } from "../../../../types/effect";
import type { Enemy } from "../../../../types/enemy";
import type { Point } from "../../../../types/world";
import { grain } from "../../../../utils/grain";
import { clamp } from "../../../../utils/math";
import { STAR } from "../../colors";
import { closeMouth, dragStars, feed, openMaw, openMouth, sendAway } from "../../device";

const BREATH = { reach: 210, drag: 56, stars: 135, ahead: 25, up: 50 } as const;
const STREAKS = 34;
const CHOKE = 3;

const chokedUntil = new WeakMap<Enemy, number>();

export const choking = (e: Enemy): boolean => (chokedUntil.get(e) ?? 0) > game.t;

const mouthOf = (e: Enemy): Point => ({ x: e.x + e.face * BREATH.ahead, y: e.y - BREATH.up });

function pullHeroes(e: Enemy, dt: number): void {
  const { x } = mouthOf(e);
  eachStanding(() => {
    const ahead = (hero.x - e.x) * e.face;
    if (ahead > 0 && ahead < BREATH.reach) {
      const gap = x - hero.x;
      hero.x += Math.sign(gap) * Math.min(Math.abs(gap), BREATH.drag * dt);
    }
  });
}

function swallowStars(e: Enemy, dt: number): void {
  const { x, y } = mouthOf(e);
  for (const star of dragStars(x, BREATH.reach, BREATH.stars * dt)) {
    sendAway(star);
    feed();
    lights.add(x, y, 50, STAR[3], 0.8, 0.3);
    sfx.pickup();
  }
}

function drawBreath(e: Enemy, k: number, t: number): void {
  const { x, y } = mouthOf(e);
  place(x, y, e.face < 0);
  for (let i = 0; i < STREAKS; i++) {
    const u = (t * (0.9 + grain(i, 2)) + grain(i, 5)) % 1;
    const far = (1 - u) ** 1.4;
    const spread = (grain(i, 9) - 0.45) * 2;
    const px = 8 + far * BREATH.reach * 0.8;
    const py = Math.min(GROUND - y - 1, spread * (5 + far * 58));
    const long = 10 + 26 * far;
    const c = STAR[i % 3 ? 3 : 4];
    hairline(px + long, py * 1.16, px, py, c, (v) => v * k);
    hairline(px + long * 0.7, py * 1.12 + 0.5, px, py + 0.5, c, (v) => v * k);
    glowLine(px + long, py * 1.16, px, py, 2.5, STAR[2], 0.3 * k * u);
  }
  ellipseRing(2, 0, 7 + Math.sin(t * 20), 12, STAR[3], 0.7 * k);
  disc(0, 0, 4 * k, STAR[4], 0.8);
  glow(6, 0, 46, STAR[2], 0.55 * k);
  place();
}

export function inhale(e: Enemy, seconds: number): void {
  let t = 0;
  openMouth(e, () => mouthOf(e));
  const breath: Effect = {
    update(dt) {
      t += dt;
      const interrupted = e.hp <= 0 || e.duel.broken > 0;
      if (openMaw()?.foe !== e) {
        chokedUntil.set(e, game.t + CHOKE);
        return false;
      }
      if (interrupted || t >= seconds) {
        closeMouth();
        return false;
      }
      pullHeroes(e, dt);
      swallowStars(e, dt);
      return true;
    },
    draw: () => drawBreath(e, clamp(t * 5) * clamp((seconds - t) * 6), t),
  };
  asFoe(() => game.fx.push(breath), e, "gold");
}
