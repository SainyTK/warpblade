import { loadJourneyRecords, saveJourneyRecords } from "../services/journeyStorage";
import { isPlaytestSession } from "../services/playtestStart";
import type { JourneyMode, JourneyRecords } from "../types/journey";
import { parseJourneyRecords } from "../utils/journeySave";

let records: JourneyRecords = parseJourneyRecords(loadJourneyRecords());

export const journeyBest = (mode: JourneyMode): number => records[mode];

export function noteJourney(mode: JourneyMode, score: number): boolean {
  if (isPlaytestSession() || score <= records[mode]) {
    return false;
  }
  records = { ...records, [mode]: score };
  saveJourneyRecords(records);
  return true;
}
