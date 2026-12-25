import type { DrillTier, Side } from "../../../../types/drill";

interface WavePlan {
  ways: readonly Side[];
  heights: readonly number[];
  share: number;
}

export const CRYSTAL_WAVES: Readonly<Record<DrillTier["level"], WavePlan>> = {
  1: { ways: [1], heights: [16], share: 0.3 },
  2: { ways: [1], heights: [12, 32], share: 0.3 },
  3: { ways: [1, -1], heights: [12, 32], share: 0.35 },
  4: { ways: [1, -1], heights: [10, 30, 50], share: 0.35 },
};
