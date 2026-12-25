import type { Goal } from "./achievement";
import type { PickToolKey } from "./build";
import type { StageId } from "./campaign";

export type UnlockReward =
  | { kind: "stage"; stage: StageId }
  | { kind: "hyper"; stage: StageId }
  | { kind: "pickTool"; tool: PickToolKey; amount: number }
  | { kind: "hero"; hero: string }
  | { kind: "item"; item: string };

export interface UnlockDef {
  id: string;
  reward: UnlockReward;
  goal: Goal;
  price?: number;
  secret?: boolean;
}

export type UnlockState = "locked" | "forSale" | "found";

export interface GoalStep {
  unlock: UnlockDef;
  have: number;
  need: number;
  gained: number;
}

export interface Discovery {
  unlock: UnlockDef;
  forSale: boolean;
}
