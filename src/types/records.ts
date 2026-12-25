import type { StageGrade } from "./run";

export interface StageBest {
  clears: number;
  fastestClear: number | null;
  bestGrade: StageGrade | null;
  mostDamage: number;
  highestLevel: number;
}

export type StageRecordKey = Exclude<keyof StageBest, "clears">;

export type StageRecords = Readonly<Record<string, StageBest>>;

export interface StageRun {
  key: string;
  cleared: boolean;
  seconds: number;
  grade: StageGrade;
  damage: number;
  level: number;
}
