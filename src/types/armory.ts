import type { TrackedStats } from "./achievement";
import type { PickToolKey } from "./build";
import type { FormId } from "./heroSheet";
import type { MasteryPoints } from "./mastery";
import type { StatKey } from "./stats";

export type ArmorySection = "Stats" | "Picks" | "Crystal" | "Gear" | "Fortune";

interface ItemBase {
  id: string;
  name: string;
  levelText: string;
  levels: number;
  firstPrice: number;
  section?: ArmorySection;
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

export type AddedRate = "crit" | "startEnergy" | "executeHeal" | "cards" | "events";

export interface GearItem extends ItemBase {
  kind: "gear";
  id: GearId;
}

export interface RunRates {
  gold: number;
  xp: number;
  foeHp: number;
  foeDamage: number;
  foePace: number;
  crowd: number;
  elites: number;
  hearts: number;
  bigHp: number;
  bigRage: number;
  attack: number;
  light: number;
  heavy: number;
  evade: number;
  taken: number;
  heroHp: number;
  speed: number;
  energyGain: number;
  burstGain: number;
  rankLoss: number;
  perfectWindow: number;
  broken: number;
  surge: number;
  crystalHp: number;
  revive: number;
  mastery: number;
  vowPay: number;
  chests: number;
  crit: number;
  startEnergy: number;
  executeHeal: number;
  cards: number;
  events: number;
}

export interface RateItem extends ItemBase {
  kind: "rate" | "fortune";
  perLevel: Partial<RunRates>;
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
  seen: string[];
  mastery: MasteryPoints;
  startForms: Record<string, FormId>;
  colours: Record<string, string>;
}

export interface LegacyShopPrice {
  firstPrice: number;
  levels: number;
}
