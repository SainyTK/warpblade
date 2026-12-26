import { strikeAround, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { Landed } from "../../../types/moves";
import { RAMPS, vfx } from "../../../vfx";

const CORE = { power: 1.8, breaks: 1, push: 40 } as const;
const AROUND = { radius: 34, wide: 52, power: 1, push: 90 } as const;
const MOVE = "eclipse";

function turnAway(foe: Enemy): void {
  if (tech("ve_back") > 1 && foe.rank !== "boss" && foe.hp > 0) {
    foe.face = Math.sign(foe.x - hero.x) || hero.face;
    foe.turn = 0;
  }
}

export function eclipseAt(foe: Enemy): Landed[] {
  const [x, y] = enemyCenter(foe);
  const radius = tech("ve_eclipse") > 0 ? AROUND.wide : AROUND.radius;
  vfx({ kind: "book", book: "orb", x, y, ramp: RAMPS.dusk, size: radius * 1.2, life: 0.2 });
  vfx({ kind: "ring", x, y, ramp: RAMPS.dawn, radius: radius * 1.15, life: 0.24, bend: 0.45 });
  vfx({ kind: "sparks", x, y, ramp: RAMPS.dawn, count: 10, spread: 180, speed: 220, gravity: 0, life: 0.2 });
  sfx.shatter(1.35);
  strikeFoe(foe, CORE, { kind: "core", move: MOVE, fromX: x });
  turnAway(foe);
  const caught = strikeAround(
    x,
    y,
    radius,
    { power: AROUND.power, breaks: 0, push: AROUND.push },
    { kind: "core", move: MOVE, but: new Set([foe]) },
  );
  for (const hit of caught) {
    turnAway(hit.foe);
  }
  return caught;
}
