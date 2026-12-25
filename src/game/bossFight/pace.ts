import { FIGHT_PACE } from "../../constants/bossFight";
import type { Enemy } from "../../types/enemy";
import { clamp } from "../../utils/math";
import { currentBossFight } from "./fight";

/** a big foe ahead of its fight's shortest length takes less, so a strong build still meets every phase */
export function pacedTaken(e: Enemy): number {
  const fight = currentBossFight();
  if (fight?.boss !== e) return 1;
  const due = 1 - fight.clock / FIGHT_PACE.shortest[fight.kind];
  const ahead = due - e.hp / e.max;
  return clamp(1 - ahead * FIGHT_PACE.firmness, FIGHT_PACE.least, 1);
}
