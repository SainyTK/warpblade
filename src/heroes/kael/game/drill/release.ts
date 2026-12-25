import { game, progress } from "../../../../game/state";
import type { SkillCast } from "../../../../types/drill";
import type { Enemy } from "../../../../types/enemy";
import { CRYSTAL_WAVES } from "../../constants/drill/release";
import { createCrystalWave } from "../effects/crystalWave";

export function releaseCrystalWaves({ tier, x, y, face }: SkillCast): void {
  const { ways, heights, share } = CRYSTAL_WAVES[tier.level];
  const damage = progress.stats.ad * (tier.damage / 10) * share;
  for (const way of ways) {
    const struck = new Set<Enemy>();
    for (const height of heights) {
      game.fx.push(createCrystalWave(x, y - height, face * way, damage, "ultimate", undefined, { rise: 0, struck }));
    }
  }
}
