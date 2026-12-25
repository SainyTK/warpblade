import type { TrackedStats } from "./achievement";
import type { PickToolKey } from "./build";
import type { FormId } from "./heroSheet";
import type { MasteryPoints } from "./mastery";
import type { StatKey } from "./stats";

export type ArmorySection = "Stats" | "Picks" | "Gear" | "Fortune";

interface ItemBase {
  id: string;
  name: string;
  levelText: string;
  levels: number;
  firstPrice: number;
}

export interface StatItem extends ItemBase {
  kind: "stat";
  stat: StatKey;
  perLevel: number;
}

export interface ToolItem extends ItemBase {
  kind: "tool";
  tool: PickToolKey;
}

export type GearId = "lodestone" | "warpShock";

export interface GearItem extends ItemBase {
  kind: "gear";
  id: GearId;
}

export interface ArmoryRates {
  gold: number;
  xp: number;
  foeHp: number;
  foeDamage: number;
  heavy: number;
  evade: number;
}

export interface RateItem extends ItemBase {
  kind: "rate" | "fortune";
  perLevel: Partial<ArmoryRates>;
}

export type ArmoryItem = StatItem | ToolItem | GearItem | RateItem;

export interface MetaSave {
  coins: number;
  owned: Record<string, number>;
  spentOnOwned: number;
  switchedOff: string[];
  achievements: string[];
  tracked: TrackedStats;
  unlocks: string[];
  /** classes, techniques and ascensions held at least once, for the Codex */
  seen: string[];
  mastery: MasteryPoints;
  /** the class each hero starts a run in, when it is not the base class */
  startForms: Record<string, FormId>;
}

export interface LegacyShopPrice {
  firstPrice: number;
  levels: number;
}
