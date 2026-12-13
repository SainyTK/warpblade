import { HERO_GUARD } from "../constants/combat";
import type { Enemy } from "../types/enemy";
import { enemyCenter } from "./enemies/enemy";
import { actingFoe, noFoeActing } from "./foeFx";
import { game } from "./state";

export function attackerAt(fromX: number): Enemy | null {
  let best: Enemy | null = null;
  let bestGap: number = HERO_GUARD.attackerReach;
  for (const e of game.enemies) {
    if (e.hp <= 0) continue;
    const gap = Math.abs(enemyCenter(e)[0] - fromX);
    if (gap < bestGap) {
      best = e;
      bestGap = gap;
    }
  }
  return best;
}

export function bigFoeBlowing(fromX: number): Enemy | null {
  if (noFoeActing()) return null;
  const foe = actingFoe() ?? attackerAt(fromX);
  return foe && foe.rank !== "minion" ? foe : null;
}
