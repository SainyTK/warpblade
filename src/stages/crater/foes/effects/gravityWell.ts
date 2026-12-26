import { GROUND } from "../../../../constants/stage";
import { disc, ellipseRing, glow, hairline, place } from "../../../../engine/frame";
import { clampStageX } from "../../../../game/adventure";
import { eachStanding, heroSlot } from "../../../../game/coopHooks";
import { hurtHero } from "../../../../game/hurtHero";
import { fxRng, game, hero, lights, particles } from "../../../../game/state";
import { boxHit, heroBox, shake } from "../../../../game/world";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import { grain } from "../../../../utils/grain";
import { clamp, TAU } from "../../../../utils/math";
import { VOID } from "../../colors";

const WELL = {
  pull: 1.15,
  reach: 74,
  tall: 70,
  drag: 62,
  half: 21,
  burst: 46,
  hit: 16,
  live: 0.14,
  fade: 0.25,
} as const;
const HEIGHT = 9;
const MOTES = 14;

function drawGather(x: number, k: number, t: number): void {
  place(x, GROUND - HEIGHT);
  for (let i = 0; i < 4; i++) {
    const r = WELL.reach * (1 - ((t * 1.3 + i / 4) % 1));
    ellipseRing(0, HEIGHT, r, r * 0.16, VOID[3], 0.25 + 0.4 * (1 - r / WELL.reach));
  }
  for (let i = 0; i < MOTES; i++) {
    const u = (t * 1.5 + grain(i, 3)) % 1;
    const a = grain(i, 7) * TAU + u * 3;
    const r = (1 - u) * WELL.reach * 0.8;
    const y = Math.min(HEIGHT, Math.sin(a) * r * 0.6);
    hairline(Math.cos(a) * r, y, Math.cos(a + 0.18) * r * 0.86, y * 0.86, VOID[4], u);
  }
  hairline(-WELL.half, HEIGHT, WELL.half, HEIGHT, VOID[4], 0.5 + 0.5 * k);
  for (const side of [-1, 1]) {
    hairline(side * WELL.half, HEIGHT - 5 - 5 * k, side * WELL.half, HEIGHT, VOID[4]);
  }
  disc(0, 0, 3 + 5 * k, VOID[3], 1);
  disc(0, 0, 2.2 + 4.6 * k, VOID[0], 1);
  ellipseRing(0, 0, 8 + 5 * k, 2.4, VOID[4]);
  glow(0, 0, 34, VOID[2], 0.3 + 0.4 * k);
  place();
}

function drawBurst(x: number, k: number): void {
  place(x, GROUND);
  for (let i = -4; i <= 4; i++) {
    const at = (i / 4) * WELL.half;
    const tall = WELL.burst * k * (1 - Math.abs(i) / 7);
    hairline(at, 0, at * 1.2, -tall, VOID[Math.abs(i) < 2 ? 4 : 3], k);
    hairline(at + 0.5, 0, at * 1.2, -tall * 0.8, VOID[4], k);
  }
  ellipseRing(0, 0, WELL.half * (1.6 - 0.6 * k), 4, VOID[4], k);
  glow(0, -14, 40, VOID[3], 0.7 * k);
  place();
}

export function gravityWell(e: Enemy): void {
  const x = clampStageX(hero.x, WELL.half);
  const damage = WELL.hit * e.power;
  const met = new Set<number>();
  let t = 0;
  const pull = (dt: number): void =>
    eachStanding(() => {
      const gap = x - hero.x;
      if (Math.abs(gap) < WELL.reach && hero.y > GROUND - WELL.tall) {
        hero.x += Math.sign(gap) * Math.min(Math.abs(gap), WELL.drag * dt);
      }
    });
  const strike = (): void =>
    eachStanding(() => {
      const box = [x - WELL.half, GROUND - WELL.burst, x + WELL.half, GROUND] as const;
      if (!met.has(heroSlot()) && boxHit(box, heroBox())) {
        met.add(heroSlot());
        hurtHero(damage, x);
      }
    });
  const open = (): void => {
    for (let i = 0; i < MOTES; i++) {
      particles.spawn(PK.SPARK, x, GROUND - 6, fxRng.range(-150, 150), -fxRng.range(40, 210), 0.4, {
        sparks: [VOID[4], VOID[3], VOID[2]],
      });
    }
    lights.add(x, GROUND - 14, 60, VOID[3], 0.8, 0.3);
    shake(0.15, 2);
    sfx.boom();
  };
  game.fx.push({
    update(dt) {
      const before = t;
      t += dt;
      if (t < WELL.pull) {
        pull(dt);
        return true;
      }
      if (before < WELL.pull) {
        open();
      }
      if (t < WELL.pull + WELL.live) {
        strike();
      }
      return t < WELL.pull + WELL.live + WELL.fade;
    },
    draw() {
      if (t < WELL.pull) {
        drawGather(x, t / WELL.pull, t);
        return;
      }
      drawBurst(x, clamp((WELL.pull + WELL.live + WELL.fade - t) / WELL.fade));
    },
  });
}
