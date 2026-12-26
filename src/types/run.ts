import type { EraId } from "../constants/eras";
import type { VowId } from "./bond";
import type { SourceId } from "./build";
import type { StageId } from "./campaign";
import type { FormId } from "./heroSheet";
import type { JourneyResult } from "./journey";
import type { MasteryGain } from "./mastery";
import type { StageRecordKey } from "./records";

/**
 * how a run ended: the hero fell, cleared the stage (also when they fell to what comes after its last wave), defeated
 * that too, or a co-op room closed under the run
 */
export type RunOutcome = "fallen" | "clear" | "beyond" | "left";

/** one source's damage over a run */
export interface SourceResult {
  id: SourceId;
  damage: number;
  /** seconds the hero held the source */
  seconds: number;
}

/** what one hero did in a run, for the end of run screen */
export interface RunReport {
  /** the hero's character id */
  hero: string;
  /** the run clock at the end */
  seconds: number;
  level: number;
  kills: number;
  form: FormId;
  bestRank: number;
  sources: SourceResult[];
  mastery: MasteryGain | null;
}

export type StageGrade = "E" | "D" | "C" | "B" | "A" | "S";

export interface StageResult {
  stage: StageId;
  hyper: boolean;
  cleared: boolean;
  grade: StageGrade;
  damage: number;
  where: string;
  miniDefeated: boolean;
  beaten: readonly StageRecordKey[];
}

/** the look a solo stage had when its run ended, for the scene behind the result screen */
export interface RunScene {
  era: EraId;
  share: number;
}

export interface RunResult {
  outcome: RunOutcome;
  coins: number;
  stage: StageResult;
  report: RunReport;
  scene?: RunScene;
  journey?: JourneyResult;
  vows?: readonly VowId[];
  daily?: { streak: number; pay: number };
}
