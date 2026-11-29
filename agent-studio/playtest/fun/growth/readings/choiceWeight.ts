import type { MeasureReading } from "../../types";
import { BOSS_CALL, MEASURE_IDS } from "../constants";
import type { HeroComparison, PolicyComparison } from "../types/model";
import { formatNumber } from "../utils/formatNumber";

const plannedOverRandom = (comparison: HeroComparison): number | null =>
  comparison.overRandom.planned?.[BOSS_CALL] ?? null;

export function choiceWeight(comparison: PolicyComparison | null): MeasureReading {
  const rated = (comparison?.heroes ?? []).filter((hero) => plannedOverRandom(hero) !== null);
  const worst = [...rated].sort((a, b) => (plannedOverRandom(a) ?? 0) - (plannedOverRandom(b) ?? 0))[0];
  if (!comparison || !worst) {
    return { id: MEASURE_IDS.choiceWeight, raw: null, note: "no planned and random runs" };
  }
  const evolutions = (policy: "random" | "planned"): string =>
    formatNumber(comparison.overall.policies[policy]?.evolutions.median ?? null);
  return {
    id: MEASURE_IDS.choiceWeight,
    raw: plannedOverRandom(worst),
    note: `${worst.hero} gains least from planned picks; all heroes ${formatNumber(plannedOverRandom(comparison.overall))}x at the boss call; median evolutions ${evolutions("planned")} planned, ${evolutions("random")} random`,
  };
}
