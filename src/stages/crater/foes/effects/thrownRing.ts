import { GROUND } from "../../../../constants/stage";
import { ellipseRing, fleck, glow, hairline, place } from "../../../../engine/frame";
import { clampStageX } from "../../../../game/adventure";
import { eachStanding, heroSlot } from "../../../../game/coopHooks";
import { hurtHero } from "../../../../game/hurtHero";
import { fxRng, game, particles } from "../../../../game/state";
import { boxHit, heroBox } from "../../../../game/world";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import { TAU } from "../../../../utils/math";
import { BRASS } from "../../colors";

export const RING = { seconds: 1.5, reach: 96, tall: 12, half: 11, lift: 6, hit: 7, homeShare: 0.6 } as const;

function drawRing(x: number, dir: number, t: number): void {
  place(x, GROUND - RING.lift);
  for (let i = 0; i < 3; i++) {
    ellipseRing(0, 0, RING.half - i * 0.5, 4 - i * 0.6, BRASS[2 + i]);
  }
  for (let i = 0; i < 4; i++) {
    const a = t * 22 + (i / 4) * TAU;
    fleck(Math.cos(a) * RING.half, Math.sin(a) * 4, BRASS[4]);
  }
  for (const y of [-2, 1, 4]) {
    hairline(-dir * 30, y, -dir * 8, y, BRASS[3], (u) => u * 0.7);
  }
  glow(0, 0, 20, BRASS[2], 0.45);
  place();
}

export function throwRing(e: Enemy): void {
  const from = e.x + e.face * 12;
  const dir = e.face;
  const damage = RING.hit * e.power;
  let t = 0;
  let x = from;
  let back = false;
  let met = new Set<number>();
  game.fx.push({
    update(dt) {
      t += dt;
      const u = t / RING.seconds;
      if (!back && u >= 0.5) {
        back = true;
        met = new Set();
      }
      x = clampStageX(from + dir * RING.reach * Math.sin(Math.min(1, u) * Math.PI), 6);
      eachStanding(() => {
        const box = [x - RING.half, GROUND - RING.tall, x + RING.half, GROUND] as const;
        if (!met.has(heroSlot()) && boxHit(box, heroBox())) {
          met.add(heroSlot());
          hurtHero(back ? damage * RING.homeShare : damage, back ? x + dir * RING.half : x - dir * RING.half);
        }
      });
      if (fxRng.chance(dt * 30)) {
        particles.spawn(PK.SPARK, x, GROUND - 1, fxRng.range(-40, 40), -fxRng.range(20, 80), 0.25, {
          sparks: [BRASS[4], BRASS[3], BRASS[2]],
        });
      }
      return u < 1;
    },
    draw: () => drawRing(x, back ? -dir : dir, t),
  });
}
