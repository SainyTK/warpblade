import { addObject, formRamp, strike, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import { surfaceBelow } from "../../../../game/world";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import { vfx } from "../../../../vfx";

const CRACK = { from: 44, reach: 150, speed: 430, half: 12, height: 34, power: 1.5 } as const;
const SPIKES = { every: 22, size: 36, up: 12, life: 0.24 } as const;
const LAUNCH = -240;
const LOOK_UP = 4;

export function breakGround(): void {
  const rank = tech("k_ground");
  if (rank === 0) {
    return;
  }
  const { face, y } = hero;
  const struck = new Set<Enemy>();
  let x = hero.x + face * CRACK.from;
  let gone = 0;
  let nextSpike = 0;
  sfx.shatter(0.8);
  addObject({
    step(dt) {
      const step = CRACK.speed * dt;
      x += face * step;
      gone += step;
      nextSpike -= step;
      const floor = surfaceBelow(x, y - LOOK_UP);
      if (nextSpike <= 0) {
        nextSpike = SPIKES.every;
        vfx({
          kind: "book",
          book: "shards",
          x,
          y: floor - SPIKES.up,
          face,
          ramp: formRamp(),
          size: SPIKES.size,
          life: SPIKES.life,
        });
      }
      const hits = strike(
        [x - CRACK.half, floor - CRACK.height, x + CRACK.half, floor + 2],
        { power: CRACK.power, breaks: rank > 1 ? 2 : 1, launch: rank > 1 ? LAUNCH : undefined, push: 40 },
        { kind: "core", move: "crack", but: struck, fromX: x - face * CRACK.half },
      );
      for (const { foe } of hits) {
        struck.add(foe);
      }
      return gone < CRACK.reach;
    },
  });
}
