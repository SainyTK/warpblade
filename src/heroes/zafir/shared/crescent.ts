import { addObject, formRamp, strike } from "../../../combat";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { WORLD_TAG } from "./blows";

const CRESCENT = { speed: 260, seconds: 0.45, half: 14, power: 0.8, chest: 18, size: 40 } as const;

export function sendCrescent(): void {
  const face = hero.face;
  const y = hero.y - CRESCENT.chest;
  const struck = new Set<Enemy>();
  let x = hero.x + face * 10;
  let age = 0;
  vfx({
    kind: "book",
    book: "crescentThin",
    x,
    y,
    ramp: formRamp(),
    face,
    size: CRESCENT.size,
    life: CRESCENT.seconds,
    vx: face * CRESCENT.speed,
  });
  addObject({
    step(dt) {
      age += dt;
      x += face * CRESCENT.speed * dt;
      const hits = strike(
        [x - CRESCENT.half, y - CRESCENT.half, x + CRESCENT.half, y + CRESCENT.half],
        { power: CRESCENT.power, push: 40, tag: WORLD_TAG },
        { kind: "light", move: "crescent", fromX: x - face, but: struck },
      );
      for (const { foe } of hits) {
        struck.add(foe);
      }
      return age < CRESCENT.seconds;
    },
  });
}
