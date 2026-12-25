import type { FormId } from "./heroSheet";

export type HeroSource = "attacks" | "heavies" | "core" | "skill" | "burst" | "executions";
export type SourceId = HeroSource | (string & {});

export type PickToolKey = "rerolls" | "skips" | "banishes";

export type PickKind = "technique" | "class" | "ascension";

export interface Build {
  techniques: Readonly<Record<string, number>>;
  ascension: string | null;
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
  | { type: "rest"; id: "rest" };

export type ChestReward = { type: "technique"; id: string; rank: number } | { type: "rest" };

export interface OpenedChest {
  at: number;
  rewards: readonly ChestReward[];
}
