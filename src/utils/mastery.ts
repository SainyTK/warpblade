import { MASTERY } from "../constants/growth";
import type { MasteryPoints } from "../types/mastery";

export const MASTERY_TOP = MASTERY.ranks.length + 1;

export const masteryKey = (hero: string, form: string): string => `${hero}/${form}`;

export const rankOfPoints = (points: number): number => 1 + MASTERY.ranks.filter((need) => points >= need).length;

export function rankSpan(points: number): { from: number; to: number | null } {
  const rank = rankOfPoints(points);
  return { from: rank === 1 ? 0 : MASTERY.ranks[rank - 2], to: rank < MASTERY_TOP ? MASTERY.ranks[rank - 1] : null };
}

export const classesMastered = (points: MasteryPoints): number =>
  Object.values(points).filter((p) => rankOfPoints(p) >= MASTERY.masterAt).length;

export interface MasteryRun {
  share: number;
  cleared: boolean;
  executions: number;
  hyper: boolean;
}

export function masteryEarned(run: MasteryRun): number {
  const share = Math.max(0, Math.min(1, run.share));
  const base =
    MASTERY.perStageShare * share + (run.cleared ? MASTERY.clear : 0) + MASTERY.perExecution * run.executions;
  return Math.round(base * (run.hyper ? MASTERY.hyper : 1));
}
