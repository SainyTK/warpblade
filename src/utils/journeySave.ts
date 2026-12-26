import type { Journey, JourneyRecords } from "../types/journey";
import { count, isRecord } from "./saveFields";

const PHASES: readonly string[] = ["doors", "pacts", "home"];

export function parseJourney(raw: unknown, heroes: readonly string[], stages: readonly string[]): Journey | null {
  if (!isRecord(raw) || raw.mode !== "expedition" || !isRecord(raw.carried)) {
    return null;
  }
  const doors = Array.isArray(raw.doors) ? raw.doors : [];
  const known = doors.every((door) => isRecord(door) && stages.includes(String(door.stage)));
  if (!known || !heroes.includes(String(raw.hero)) || !PHASES.includes(String(raw.phase))) {
    return null;
  }
  return raw as unknown as Journey;
}

export function parseJourneyRecords(raw: unknown): JourneyRecords {
  const saved = isRecord(raw) ? raw : {};
  return { expedition: count(saved.expedition), lords: count(saved.lords) };
}
