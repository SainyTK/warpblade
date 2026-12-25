import { EXECUTE } from "../constants/duel";
import { enemyBox, enemyCenter } from "../game/enemies/enemy";
import { feat } from "../game/feat";
import { game, hero, progress } from "../game/state";
import { shake } from "../game/world";
import { sfx } from "../services/audio";
import type { Enemy } from "../types/enemy";
import type { MoveRun } from "../types/moves";
import { vfx } from "../vfx";
import { isBroken, spendBroken } from "./duel";
import { form } from "./form";
import { giveBurst } from "./meters";
import { start } from "./run";
import { strikeAround, strikeFoe } from "./strike";

const EXECUTE_MOVE = "execute";
const victims = new WeakMap<MoveRun, Enemy>();

function within(e: Enemy): boolean {
  const [left, top, right, bottom] = enemyBox(e);
  const near = hero.face > 0 ? left - hero.x : hero.x - right;
  const far = hero.face > 0 ? right - hero.x : hero.x - left;
  return near <= EXECUTE.ahead && far >= -EXECUTE.behind && top <= hero.y && bottom >= hero.y - EXECUTE.lift;
}

/** the broken foe K would execute now: the nearest one ahead, within arm's reach */
export function executable(): Enemy | null {
  let best: Enemy | null = null;
  for (const e of game.enemies) {
    if (e.hp <= 0 || !isBroken(e) || !within(e)) {
      continue;
    }
    if (!best || Math.abs(e.x - hero.x) < Math.abs(best.x - hero.x)) {
      best = e;
    }
  }
  return best;
}

export function startExecution(): boolean {
  const foe = executable();
  if (!foe || !start(EXECUTE_MOVE) || !hero.run) {
    return false;
  }
  victims.set(hero.run, foe);
  hero.inv = Math.max(hero.inv, hero.run.def.time);
  game.slow = Math.max(game.slow, EXECUTE.slow);
  return true;
}

export const victimOf = (run: MoveRun): Enemy | null => victims.get(run) ?? null;

/** the finishing blow of an execution; every kit's `execute` move calls it from a cue at the moment it lands */
export function finishExecution(run: MoveRun): void {
  const foe = victimOf(run);
  if (!foe) {
    return;
  }
  const [cx, cy] = enemyCenter(foe);
  const ramp = form().look.ramp;
  const big = foe.rank !== "minion";
  strikeFoe(
    foe,
    { power: big ? EXECUTE.bigPower : EXECUTE.power, weight: "crush", push: 160 },
    { kind: "execute", move: EXECUTE_MOVE },
  );
  spendBroken(foe);
  strikeAround(
    cx,
    cy,
    EXECUTE.shock,
    { power: EXECUTE.shockPower, breaks: 1, push: 170, weight: "heavy" },
    {
      kind: "execute",
      move: EXECUTE_MOVE,
      but: new Set([foe]),
    },
  );
  hero.hp = Math.min(progress.stats.hp, hero.hp + progress.stats.hp * EXECUTE.heal);
  giveBurst(EXECUTE.burst);
  vfx({ kind: "book", book: "cross", x: cx, y: cy, ramp, size: big ? 120 : 84, life: 0.3, face: hero.face });
  vfx({ kind: "ring", x: cx, y: cy, ramp, radius: EXECUTE.shock * 1.3, life: 0.4, bend: 1 });
  vfx({ kind: "punch", x: cx, y: cy, zoom: 0.1, life: 0.4 });
  vfx({ kind: "impactFrame", life: 0.06 });
  shake(0.3, 4);
  sfx.execute();
  feat({ kind: "execute", rank: foe.rank });
}
