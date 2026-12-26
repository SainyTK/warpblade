import { addObject, strikeAround, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { RAMPS, vfx } from "../../../vfx";
import { drainPoison, poison } from "./poison";

const REACH = 60;
const SPLASH = 0.5;
const MOVE = "harvest";

export function reapPoison(foe: Enemy): void {
  if (tech("ve_ns_harvest") === 0) {
    return;
  }
  const power = drainPoison(foe);
  const [x, y] = enemyCenter(foe);
  vfx({ kind: "book", book: "crescent", x, y, ramp: RAMPS.jade, size: 64, life: 0.22, angle: 40 });
  vfx({ kind: "sparks", x, y, ramp: RAMPS.jade, count: 10, spread: 180, speed: 190, life: 0.24 });
  sfx.shatter(0.9);
  strikeFoe(foe, { power, breaks: 0, weight: "heavy" }, { kind: "core", move: MOVE, fromX: x });
  if (tech("ve_ns_harvest") < 2) {
    return;
  }
  vfx({ kind: "ring", x, y, ramp: RAMPS.jade, radius: REACH, life: 0.26, bend: 0.4 });
  const caught = strikeAround(
    x,
    y,
    REACH,
    { power: power * SPLASH, breaks: 0, push: 40 },
    { kind: "core", move: MOVE, but: new Set([foe]) },
  );
  addObject({
    step() {
      for (const hit of caught) {
        poison(hit.foe);
      }
      return false;
    },
  });
}
