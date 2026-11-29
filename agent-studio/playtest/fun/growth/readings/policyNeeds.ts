import { MEASURE_IDS } from "../constants";
import type { CardPolicy } from "../types/model";

const POLICY_MEASURES: Readonly<Record<CardPolicy, readonly string[]>> = {
  random: [
    MEASURE_IDS.powerAgainstWorld,
    MEASURE_IDS.growthRunway,
    MEASURE_IDS.decisionsPerRun,
    MEASURE_IDS.chosenGrowth,
    MEASURE_IDS.noveltyRate,
    MEASURE_IDS.choiceWeight,
  ],
  planned: [MEASURE_IDS.choiceWeight],
  strongest: [MEASURE_IDS.buildSpread, MEASURE_IDS.choiceWeight],
};

export const needsRuns = (policy: CardPolicy, measures: readonly string[]): boolean =>
  measures.some((id) => POLICY_MEASURES[policy].includes(id));
