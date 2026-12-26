import { addObject, ascended, formRamp, strike } from "../../../combat";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { openWound } from "../shared/wounds";
import { petalCap } from "./cap";

const START = 120;
const SPEED = 520;
const RANGE = 260;
const HALF = { x: 14, y: 24 } as const;
const BLOW = { power: 1.2, breaks: 0, push: 30, weight: "light" } as const;
const WOUNDS = 2;
const CHEST = 18;
const DRAWN_EVERY = 0.03;

export function petalWind(): void {
  if (!ascended("sa_asc_wind")) {
    return;
  }
  const { face } = hero;
  const y = hero.y - CHEST;
  const struck = new Set<Enemy>();
  let flown = START;
  let next = 0;
  let x = hero.x + face * START;
  addObject({
    tag: "petalWind",
    step(dt) {
      flown += SPEED * dt;
      x += face * SPEED * dt;
      next -= dt;
      if (next <= 0) {
        next = DRAWN_EVERY;
        const ramp = formRamp();
        vfx({ kind: "book", book: "crescent", x, y, ramp, face, size: 52, life: 0.09 });
        vfx({ kind: "book", book: "petals", x: x - face * 12, y, ramp, size: 16, life: 0.2, alpha: 0.7 });
      }
      const hits = strike([x - HALF.x, y - HALF.y, x + HALF.x, y + HALF.y], BLOW, {
        kind: "core",
        move: "petalWind",
        fromX: x - face * START,
        but: struck,
      });
      for (const { foe } of hits) {
        struck.add(foe);
        openWound(foe, WOUNDS, petalCap());
      }
      return flown < START + RANGE;
    },
  });
}
