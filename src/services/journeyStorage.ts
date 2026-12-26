import type { Journey, JourneyRecords } from "../types/journey";

const KEY = "warpblade-journey-v1";
const RECORDS_KEY = "warpblade-journey-records-v1";

function read(key: string): unknown {
  try {
    const text = localStorage.getItem(key);
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

export const loadJourney = (): unknown => read(KEY);
export const saveJourney = (journey: Journey): void => write(KEY, journey);

export function forgetJourney(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    return;
  }
}

export const loadJourneyRecords = (): unknown => read(RECORDS_KEY);
export const saveJourneyRecords = (records: JourneyRecords): void => write(RECORDS_KEY, records);
