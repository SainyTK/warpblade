import { ENDING_STAGE } from "../constants/ending";
import { loadEnding, saveEnding } from "../services/endingStorage";
import type { EndingRecord } from "../types/ending";
import type { RunResult } from "../types/run";
import { parseEnding } from "../utils/endingRecord";
import { chosenJob } from "./jobs";
import { keepsStageRecords } from "./stageRecords";

let record = parseEnding(loadEnding());
let fresh = false;

export const endingRecord = (): EndingRecord | null => record;

export const endingIsFresh = (): boolean => fresh;

export function reachEnding({ stage, report }: RunResult): boolean {
  fresh = stage?.stage === ENDING_STAGE && stage.cleared && record === null;
  if (!fresh || !report) return false;
  record = { hero: report.hero, job: chosenJob(report.hero), seconds: report.seconds };
  if (keepsStageRecords()) saveEnding(record);
  return true;
}

export function endingSeen(): void {
  fresh = false;
}
