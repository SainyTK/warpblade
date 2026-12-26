import { addObject, ascended, formRamp, strike, tech } from "../../../combat";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Box } from "../../../types/world";
import { vfx } from "../../../vfx";
import { giveFury } from "../shared/fury";
import { type Slab, slabsIn } from "./slabs";

const ROCK = { reach: 90, height: 54, power: 2.2, breaks: 2, push: 170, launch: -170 } as const;
const CASCADE_DELAY = 0.08;
const CHOIR_FURY = 7;
const BACKWARD = 0.3;
export const GROWN = { power: 0.5, burst: 0.25 } as const;

const rockReach = (): number => ROCK.reach * (tech("br_es_rock") > 0 ? 2 : 1);

const rockBreaks = (): number => ROCK.breaks + (tech("br_es_rock") > 1 ? 1 : 0);

export function later(seconds: number, act: () => void): void {
  let left = seconds;
  addObject({
    step(dt) {
      left -= dt;
      if (left <= 0) {
        act();
      }
      return left > 0;
    },
  });
}

export function shatter(x: number, y: number, face: number, grown = 0, share = 1): void {
  const ramp = formRamp();
  const reach = rockReach() * (1 + GROWN.burst * grown);
  const box: Box = face > 0 ? [x, y - ROCK.height, x + reach, y] : [x - reach, y - ROCK.height, x, y];
  strike(
    box,
    {
      power: ROCK.power * (1 + GROWN.power * grown) * share,
      breaks: rockBreaks(),
      push: ROCK.push,
      launch: ROCK.launch,
      around: true,
    },
    { kind: "heavy", move: "rock", fromX: x },
  );
  vfx({ kind: "book", book: "shards", x: x + face * 26, y: y - 20, face, ramp, size: 64, life: 0.3, vx: face * 160 });
  vfx({
    kind: "sparks",
    x,
    y: y - 18,
    ramp,
    count: 14,
    angle: 30,
    face,
    spread: 60,
    speed: 260 * (reach / ROCK.reach),
    gravity: 520,
    life: 0.5,
    length: 3,
  });
  vfx({ kind: "ring", x, y: y - 18, ramp, radius: 34, life: 0.2, bend: 0.5 });
  shake(0.16, 2.4);
  sfx.shatter(0.8);
  if (ascended("br_es_avalanche")) {
    for (const next of slabsIn(box)) {
      later(CASCADE_DELAY, () => smashSlab(next, face));
    }
  }
}

export function spendSlab(slab: Slab): void {
  slab.gone = true;
  if (tech("br_es_choir") > 0) {
    giveFury(CHOIR_FURY);
  }
}

export function smashSlab(slab: Slab, face: number, bothWays = false): void {
  if (slab.gone) {
    return;
  }
  spendSlab(slab);
  shatter(slab.x, slab.y, face);
  if (bothWays) {
    shatter(slab.x, slab.y, -face, 0, BACKWARD);
  }
}
