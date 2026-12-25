import { slash, tech } from "../../../combat";
import type { MoveRun } from "../../../types/moves";
import { sendCrescent } from "./crescent";
import { momentumTier } from "./momentum";
import { SPIN_MOVES } from "./spins";

const TOP_TIER = 2;

export function spinFlourish(run: MoveRun): void {
  if (!SPIN_MOVES.has(run.id)) {
    return;
  }
  const tier = momentumTier();
  if (tier >= 1) {
    slash({ radius: 40, from: -160, to: 200, width: 6, squash: 0.36, life: 0.16 });
  }
  if (tier >= TOP_TIER) {
    slash({ radius: 46, from: 220, to: -140, width: 9, squash: 0.3, life: 0.2 });
    if (tech("za_turn") > 1) {
      sendCrescent();
    }
  }
}
