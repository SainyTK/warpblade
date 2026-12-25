import { boxFrom, breakFoe, formRamp, start, strikeFoe } from "../../../combat";
import { ENEMIES } from "../../../constants/enemies";
import { stageBounds } from "../../../game/adventure";
import { enemyBox, enemyHalfWidth } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveRun } from "../../../types/moves";
import type { Box } from "../../../types/world";
import { isRiftGate } from "../../../utils/riftGate";
import { vfx } from "../../../vfx";

const CHARGE = {
  carryUntil: 0.26,
  shoulder: 12,
  gap: 4,
  edge: 10,
  feel: 12,
  heavyWeight: 0.75,
  hold: 0.3,
  wholeBar: 99,
} as const;
const AHEAD: Box = [2, -36, 22, 0];
const SLAM = { power: 1.4, anvil: 1.2, crowd: 0.9, drop: 0.6 } as const;
const CHEST = 18;

const carriedBy = new WeakMap<MoveRun, Enemy[]>();

/** too heavy to carry: the charge stops against it, and what it carries is slammed into it */
export const heavyFoe = (e: Enemy): boolean =>
  e.rank !== "minion" || e.elite || isRiftGate(e) || ENEMIES[e.type].weight >= CHARGE.heavyWeight;

export interface ChargeRules {
  slammed?(x: number, foes: readonly Enemy[]): void;
}

const alive = (e: Enemy): boolean => e.hp > 0;

function foeIn(box: Box, but: readonly Enemy[]): Enemy | undefined {
  return game.enemies.find((e) => alive(e) && !but.includes(e) && boxHit(box, enemyBox(e)));
}

function slam(carried: readonly Enemy[], anvil: Enemy | null, x: number, rules: ChargeRules): void {
  for (const e of carried.filter(alive)) {
    strikeFoe(e, { power: SLAM.power, breaks: 0, push: 30, weight: "crush" }, { kind: "heavy", move: "slam" });
    breakFoe(e, CHARGE.wholeBar);
  }
  if (anvil) {
    strikeFoe(
      anvil,
      { power: SLAM.anvil, breaks: carried.length > 0 ? 2 : 1, push: 50, weight: "heavy" },
      { kind: "heavy", move: "slam" },
    );
  }
  const ramp = formRamp();
  vfx({ kind: "ring", x, y: hero.y - CHEST, ramp, radius: 30, life: 0.24, bend: 0.8 });
  vfx({ kind: "book", book: "smash", x, y: hero.y - CHEST, ramp, face: hero.face, size: 48, life: 0.2 });
  shake(0.16, carried.length > 0 ? 3 : 2);
  sfx.crush();
  rules.slammed?.(x, carried);
  start("slam");
}

function place(carried: readonly Enemy[]): number {
  let front = hero.x + hero.face * CHARGE.shoulder;
  for (const e of carried.filter(alive)) {
    const half = enemyHalfWidth(e);
    e.x = front + hero.face * half;
    e.vx = 0;
    e.stagger = Math.max(e.stagger, CHARGE.hold);
    front = e.x + hero.face * (half + CHARGE.gap);
  }
  return front;
}

/** the charge picks up what it meets and drives it ahead; an edge, a gate or a heavy foe ends it in a slam */
export function carry(run: MoveRun, rules: ChargeRules): void {
  if (run.t > CHARGE.carryUntil) {
    return;
  }
  const carried = carriedBy.get(run) ?? [];
  carriedBy.set(run, carried);
  const met = foeIn(boxFrom(hero.x, hero.y, hero.face, AHEAD), carried);
  if (met && heavyFoe(met)) {
    carriedBy.delete(run);
    slam(carried, met, hero.x + hero.face * CHARGE.shoulder, rules);
    return;
  }
  if (met) {
    carried.push(met);
  }
  if (carried.length === 0) {
    return;
  }
  const front = place(carried);
  const beyond = foeIn(boxFrom(front, hero.y, hero.face, [0, -36, CHARGE.feel, 0]), carried);
  const { left, right } = stageBounds();
  const walled = front <= left + CHARGE.edge || front >= right - CHARGE.edge;
  if ((beyond && heavyFoe(beyond)) || walled) {
    carriedBy.delete(run);
    slam(carried, beyond && heavyFoe(beyond) ? beyond : null, front, rules);
    return;
  }
  if (beyond) {
    carried.push(beyond);
  }
}

/** the charge ran out: two or more foes carried together are crushed into each other, one is thrown off */
export function dropCarried(run: MoveRun): void {
  const carried = (carriedBy.get(run) ?? []).filter(alive);
  carriedBy.delete(run);
  const together = carried.length > 1;
  for (const e of carried) {
    strikeFoe(e, together ? { power: SLAM.crowd, breaks: 1, push: 90 } : { power: SLAM.drop, push: 140 }, {
      kind: together ? "heavy" : "evade",
      move: "charge",
    });
  }
}
