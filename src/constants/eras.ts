import type { EnemyType } from "../types/enemy";

/** the five looks that pass behind the start menu */
export type MenuEraId = "day" | "rain" | "night" | "twilight" | "abyss";
export type EraId = MenuEraId | "foundry" | "glacier" | "skyway" | "blight" | "archive";

export interface Era {
  id: MenuEraId;
  first: number;
  last: number;
  /** the foe that floats, which the Rift Warden calls */
  flyer: EnemyType;
}

export const ERAS: readonly Era[] = [
  { id: "day", first: 1, last: 5, flyer: "moth" },
  { id: "rain", first: 6, last: 10, flyer: "stormkite" },
  { id: "night", first: 11, last: 15, flyer: "wisp" },
  { id: "twilight", first: 16, last: 20, flyer: "sprite" },
  { id: "abyss", first: 21, last: 30, flyer: "eye" },
];
