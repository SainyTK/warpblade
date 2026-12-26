import { PACT_POWER } from "../../constants/pacts";
import { hero, progress } from "../../game/state";
import { hasTrait } from "../../store/bonds";
import type { Enemy } from "../../types/enemy";
import { isRiftGate } from "../../utils/riftGate";
import { streakPower } from "./streak";

const { lastStand, duelist, plainBlows, reaper } = PACT_POWER;

export function bondPower(e: Enemy, crit: boolean): number {
  let power = 1 + streakPower();
  if (hasTrait("lastStand") && hero.hp < progress.stats.hp * lastStand.below) {
    power *= lastStand.attack;
  }
  if (hasTrait("duelistsMark")) {
    power *= e.rank === "minion" ? duelist.minion : duelist.big;
  }
  if (hasTrait("steadyBlows") && !crit) {
    power *= plainBlows;
  }
  return power;
}

export const reaps = (e: Enemy): boolean =>
  hasTrait("reaper") && e.rank === "minion" && !e.elite && !isRiftGate(e) && e.hp < e.max * reaper.below;
