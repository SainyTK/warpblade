import type { FormId } from "./heroSheet";

/** the hero's own presses, and the blows that count for them */
export type HeroSource = "attacks" | "heavies" | "core" | "skill" | "burst" | "executions";
/** what dealt a hit, for the end of run screen */
export type SourceId = HeroSource | (string & {});

export type PickToolKey = "rerolls" | "skips" | "banishes";

/** what a level up gives to choose: a technique, the class at its level, or the ascension at its own */
export type PickKind = "technique" | "class" | "ascension";

export interface Build {
  /** held techniques by id, at rank 1 or 2 */
  techniques: Readonly<Record<string, number>>;
  ascension: string | null;
  /** banished technique ids, never dealt again this run */
  banished: readonly string[];
  rerolls: number;
  skips: number;
  banishes: number;
  chest: OpenedChest | null;
}

export type Card =
  | { type: "technique"; id: string; rank: number }
  | { type: "class"; id: FormId }
  | { type: "ascension"; id: string }
  /** a rest, when too few techniques are left to fill the cards */
  | { type: "rest"; id: "rest" };

export type ChestReward = { type: "technique"; id: string; rank: number } | { type: "rest" };

export interface OpenedChest {
  at: number;
  rewards: readonly ChestReward[];
}
