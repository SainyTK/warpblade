import { addObject, formRamp, strike } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { WORLD_TAG } from "./blows";
import { momentumPower } from "./momentum";

const MOON = {
  seconds: 3,
  radius: 46,
  flat: 0.75,
  turnsPerSecond: 1.2,
  blade: 12,
  again: 0.4,
  power: 0.7,
  breaks: 0.25,
  trailEvery: 0.03,
  trailArc: 55,
  chest: 18,
} as const;

const DEGREES = 180 / Math.PI;

export const MOON_TAG = "zafir-moon";

export function throwMoon(): void {
  const ramp = formRamp();
  const struckAt = new Map<Enemy, number>();
  let age = 0;
  let angle = hero.face > 0 ? 0 : Math.PI;
  let trail = 0;
  sfx.swingHeavy(1.3);
  addObject({
    tag: MOON_TAG,
    step(dt) {
      age += dt;
      trail -= dt;
      angle += Math.PI * 2 * MOON.turnsPerSecond * momentumPower() * dt;
      const cx = hero.x;
      const cy = hero.y - MOON.chest;
      const x = cx + Math.cos(angle) * MOON.radius;
      const y = cy - Math.sin(angle) * MOON.radius * MOON.flat;
      const hits = strike(
        [x - MOON.blade, y - MOON.blade, x + MOON.blade, y + MOON.blade],
        { power: MOON.power * momentumPower(), breaks: MOON.breaks, push: 50, tag: WORLD_TAG, around: true },
        {
          kind: "skill",
          move: "moon",
          fromX: cx,
          but: new Set([...struckAt].filter(([, at]) => age - at < MOON.again).map(([e]) => e)),
        },
      );
      for (const { foe } of hits) {
        struckAt.set(foe, age);
      }
      if (trail <= 0) {
        trail = MOON.trailEvery;
        const to = angle * DEGREES;
        vfx({
          kind: "arc",
          x: cx,
          y: cy,
          face: 1,
          ramp,
          radius: MOON.radius,
          from: to - MOON.trailArc,
          to,
          width: 7,
          squash: MOON.flat,
          life: 0.09,
        });
      }
      return age < MOON.seconds;
    },
  });
}
