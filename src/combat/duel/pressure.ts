import { PRESSURE, STEEL } from "../../constants/duel";
import { stageAreaShare } from "../../game/adventure";
import { enemyCenter } from "../../game/enemies/enemy";
import { giveTurn } from "../../game/enemies/formation";
import { game, hero } from "../../game/state";
import { sfx } from "../../services/audio";
import type { Enemy } from "../../types/enemy";
import { RAMPS, vfx } from "../../vfx";
import { isBroken } from "./break";
import { roleOf } from "./roleOf";
import { answersBack, pressureLimit } from "./state";

export const steeled = (e: Enemy): boolean => e.duel.steel > 0;

export function steelFoe(e: Enemy): void {
  Object.assign(e.duel, { steel: STEEL.seconds, pressure: 0 });
  Object.assign(e, { stagger: 0, cd: Math.min(e.cd, STEEL.answerIn) });
  giveTurn(e);
  const [cx, cy] = enemyCenter(e);
  vfx({ kind: "ring", x: cx, y: cy, ramp: RAMPS.gold, radius: 26, life: 0.28, bend: 0.2 });
  sfx.block();
}

const sideOf = (e: Enemy): number => Math.sign(e.x - hero.x) || 1;

function roomToSteel(e: Enemy): boolean {
  const side = sideOf(e);
  const most = stageAreaShare() < STEEL.lonelyUntil ? 1 : STEEL.mostASide;
  const others = game.enemies.filter((o) => o !== e && o.hp > 0 && steeled(o) && sideOf(o) === side).length;
  return others < most;
}

export function pressFoe(e: Enemy): void {
  const role = roleOf(e);
  if (!answersBack(role) || isBroken(e) || steeled(e) || e.air) {
    return;
  }
  e.duel.pressure++;
  e.duel.calm = 0;
  if (e.duel.pressure >= pressureLimit(role) && roomToSteel(e)) {
    steelFoe(e);
  }
}

export function relieveFoe(e: Enemy): void {
  Object.assign(e.duel, { pressure: 0, steel: 0 });
}

export function tickPressure(e: Enemy, dt: number): void {
  const duel = e.duel;
  duel.steel = Math.max(0, duel.steel - dt);
  if (!duel.pressure) {
    return;
  }
  duel.calm += dt;
  if (duel.calm > PRESSURE.calm) {
    duel.pressure = 0;
  }
}
