import { breakFoe } from "../../combat/duel";
import type { Enemy } from "../../types/enemy";
import type { Box } from "../../types/world";
import { dealDamage } from "../damage";
import { enemyBox } from "../enemies/enemy";
import { game, progress } from "../state";
import { boxHit } from "../world";

export interface StageStrike {
  power: number;
  breaks?: number;
  push?: number;
  launch?: number;
  stun?: number;
}

export function stageStrike(box: Box, blow: StageStrike, fromX = (box[0] + box[2]) / 2): Enemy[] {
  const struck = game.enemies.filter((e) => e.hp > 0 && boxHit(box, enemyBox(e)));
  for (const e of struck) {
    dealDamage(e, progress.stats.ad * blow.power, {
      source: "Stage",
      fromX,
      kx: (Math.sign(e.x - fromX) || 1) * (blow.push ?? 0),
      launch: blow.launch,
      stun: blow.stun,
      heavy: true,
    });
    if (e.hp > 0) {
      breakFoe(e, blow.breaks ?? 1);
    }
  }
  return struck;
}
