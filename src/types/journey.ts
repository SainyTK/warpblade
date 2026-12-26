import type { PactId } from "./bond";
import type { Build } from "./build";
import type { StageId } from "./campaign";
import type { EnemyType } from "./enemy";
import type { FormId } from "./heroSheet";

export type JourneyMode = "expedition" | "lords";

export type LegKind = "hold" | "hunt" | "duel" | "lord";

export type LegPay = "pact" | "technique" | "mend" | "gold";

export interface Door {
  stage: StageId;
  kind: LegKind;
  pay: LegPay;
}

export interface LegPlan {
  kind: LegKind;
  from: number;
  to: number;
  rate: number;
  gates: number;
  quiet: boolean;
  boss: EnemyType | null;
  fallCost: number;
  crystalShare: number;
}

export type JourneyPhase = "doors" | "pacts" | "fight" | "home";

export interface CarriedHero {
  form: FormId;
  level: number;
  xp: number;
  build: Build;
  heartShards: number;
  manaShards: number;
  hp: number;
  energy: number;
  burst: number;
}

export interface Journey {
  mode: JourneyMode;
  hero: string;
  leg: number;
  cleared: number;
  phase: JourneyPhase;
  doors: readonly Door[];
  door: Door | null;
  pactChoices: readonly PactId[];
  pacts: readonly PactId[];
  lords: readonly EnemyType[];
  crystal: number;
  coins: number;
  kills: number;
  seconds: number;
  carried: CarriedHero | null;
}

export interface JourneyResult {
  mode: JourneyMode;
  legs: number;
  goal: number;
  best: number;
  record: boolean;
  pacts: readonly PactId[];
}

export type JourneyRecords = Readonly<Record<JourneyMode, number>>;
