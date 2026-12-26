import { addObject, strikeAround, tech, victimOf } from "../../../../combat";
import { game, hero } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import type { Landed } from "../../../../types/moves";
import { RAMPS, vfx } from "../../../../vfx";

const REACH = 130;
const AFTER = 0.14;
const DRAG = { seconds: 0.3, speed: 340, room: 18 } as const;
const HOLD = 1;
const CHEST = 18;
const TOUCH = { power: 0.4, breaks: 0, weight: "light" } as const;

const drawable = (e: Enemy): boolean => e.hp > 0 && e.rank === "minion" && Math.abs(e.x - hero.x) < REACH;

function grasp(victim: Enemy): void {
  const y = hero.y - CHEST;
  vfx({ kind: "ring", x: hero.x, y, ramp: RAMPS.dusk, radius: REACH, life: 0.26, bend: 0.3 });
  vfx({ kind: "book", book: "orb", x: hero.x, y, ramp: RAMPS.dusk, size: 60, life: DRAG.seconds });
  strikeAround(hero.x, y, REACH, TOUCH, { kind: "core", move: "closingDark", but: new Set([victim]) });
  sfx.warp();
}

function holdStill(foes: readonly Enemy[]): void {
  if (tech("ve_rite") < 2) {
    return;
  }
  for (const e of foes) {
    e.stun = Math.max(e.stun, HOLD);
  }
}

function drag(foes: readonly Enemy[], dt: number): void {
  for (const e of foes) {
    const gap = Math.abs(hero.x - e.x) - DRAG.room;
    e.vx = 0;
    e.x += Math.sign(hero.x - e.x) * Math.max(0, Math.min(gap, DRAG.speed * dt));
  }
}

export function closeDark(hit: Landed): void {
  const run = hero.run;
  if (hit.kind !== "execute" || tech("ve_rite") === 0 || !run || victimOf(run) !== hit.foe) {
    return;
  }
  let age = 0;
  let caught: Enemy[] | null = null;
  addObject({
    step(dt) {
      age += dt;
      if (age < AFTER) {
        return true;
      }
      if (!caught) {
        caught = game.enemies.filter(drawable);
        grasp(hit.foe);
        holdStill(caught);
      }
      drag(caught, dt);
      return age < AFTER + DRAG.seconds;
    },
  });
}
