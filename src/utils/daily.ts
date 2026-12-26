import { VOWS } from "../constants/vows";
import type { VowId } from "../types/bond";
import type { StageId } from "../types/campaign";
import { Rng } from "./rng";

const VOWS_A_DAY = 2;
const DAY_MS = 86_400_000;
const HASH = 16_777_619;
const START = 2_166_136_261;

export interface DailyRift {
  key: string;
  hero: string;
  stage: StageId;
  vows: readonly VowId[];
}

export function dayKey(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${String(now.getDate()).padStart(2, "0")}`;
}

const dayNumber = (key: string): number => Math.round(Date.parse(`${key}T00:00:00Z`) / DAY_MS);

export const nextDay = (from: string, to: string): boolean => dayNumber(to) - dayNumber(from) === 1;

export function dailySeed(key: string): number {
  let seed = START;
  for (const letter of `rift ${key}`) {
    seed = Math.imul(seed ^ letter.charCodeAt(0), HASH) >>> 0;
  }
  return seed;
}

export function dailyRift(key: string, heroes: readonly string[], stages: readonly StageId[]): DailyRift {
  const rng = new Rng(dailySeed(key));
  const hero = rng.pick(heroes);
  const stage = rng.pick(stages);
  const vows = rng.shuffle(VOWS.map((vow) => vow.id)).slice(0, VOWS_A_DAY);
  return { key, hero, stage, vows };
}
