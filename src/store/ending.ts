import { ENDING_IDS, endingOf } from "../constants/ending";
import { loadEnding, saveEnding } from "../services/endingStorage";
import type { EndingId, EndingRecord } from "../types/ending";
import type { RunResult } from "../types/run";
import { parseEnding } from "../utils/endingRecord";
import { keepsStageRecords } from "./stageRecords";

const records = new Map(ENDING_IDS.map((id) => [id, parseEnding(loadEnding(id))]));
let shown: EndingId = "dawn";
let fresh = false;

export const endingRecord = (id: EndingId = shown): EndingRecord | null => records.get(id) ?? null;

export const endingIsFresh = (): boolean => fresh;

export const shownEnding = (): EndingId => shown;

export function lookAtEnding(id: EndingId): void {
  shown = id;
  fresh = false;
}

export function reachEnding({ stage, report, journey }: RunResult): boolean {
  const id = journey ? null : endingOf(stage.stage);
  if (id === null || !stage.cleared || records.get(id)) {
    return false;
  }
  const record = { hero: report.hero, form: report.form, seconds: report.seconds };
  records.set(id, record);
  shown = id;
  fresh = true;
  if (keepsStageRecords()) {
    saveEnding(id, record);
  }
  return true;
}

export function endingSeen(): void {
  fresh = false;
}
