import { SEED } from "../constants/stage";
import { isPlaytestSession } from "./playtestStart";

export function stageSeed(): number {
  if (isPlaytestSession()) return SEED;
  return crypto.getRandomValues(new Uint32Array(1))[0];
}
