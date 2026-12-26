import { addObject, strike, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { bolt } from "./cut";

const START = 26;
const SPEED = 560;
const RANGE = 190;
const TALL = 34;
const HALF = 10;
const DRAWN_EVERY = 14;
const BLOW = { power: 1.3, breaks: 0.5, push: 40, weight: "heavy" } as const;

export const GROUND_BOLT = "groundBolt";

export function thunderRoad(): void {
  if (tech("sa_rn_chop") === 0) {
    return;
  }
  const { face } = hero;
  const struck = new Set<Enemy>();
  let x = hero.x + face * START;
  let drawnAt = x;
  let flown = 0;
  const { y: feet } = hero;
  sfx.thunder();
  addObject({
    tag: GROUND_BOLT,
    step(dt) {
      x += face * SPEED * dt;
      flown += SPEED * dt;
      const floor = surfaceBelow(x, feet - 1);
      if (Math.abs(x - drawnAt) >= DRAWN_EVERY) {
        bolt(drawnAt, floor - 3, x, floor - 3, 4, 0.18);
        bolt(x, floor - TALL, x, floor, 2, 0.12);
        drawnAt = x;
      }
      const hits = strike([x - HALF, floor - TALL, x + HALF, floor + 2], BLOW, {
        kind: "heavy",
        move: GROUND_BOLT,
        fromX: x - face * START,
        but: struck,
      });
      for (const { foe } of hits) {
        struck.add(foe);
      }
      return flown < RANGE;
    },
  });
}
