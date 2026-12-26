import type { Journey } from "../../types/journey";

let journey: Journey | null = null;

export const currentJourney = (): Journey | null => journey;
export const inJourney = (): boolean => journey !== null;

export function setJourney(next: Journey | null): void {
  journey = next;
}

export function updateJourney(change: Partial<Journey>): Journey {
  if (!journey) {
    throw new Error("No journey is under way");
  }
  journey = { ...journey, ...change };
  return journey;
}
