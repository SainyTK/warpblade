import { SEED } from "../constants/stage";
import { isPlaytestSession } from "./playtestStart";

let fixed: number | null = null;

export function fixStageSeed(seed: number | null): void {
  fixed = seed;
}

export function stageSeed(): number {
  if (isPlaytestSession()) return SEED;
  return fixed ?? crypto.getRandomValues(new Uint32Array(1))[0];
}
