import type { EnemyType } from "../types/enemy";
import type { LegKind, LegPay } from "../types/journey";

export const EXPEDITION = {
  legs: 6,
  legClock: 50,
  rate: 0.62,
  doors: 3,
  deepFrom: 246,
  deepTo: 296,
  huntGates: 3,
  legMend: 0.2,
  mendPay: { hero: 0.6, crystal: 0.35 },
  foeGold: 0.65,
  goldPay: 90,
  goldPerLeg: 15,
  perDeepLeg: { foeHp: 1.28, foeDamage: 1.12 },
} as const;

export const LORDS = {
  clock: 228,
  least: 3,
  fallCost: 1 / 4,
  mend: 0.5,
  draft: ["class", "technique", "technique", "technique", "ascension", "technique", "technique", "technique"],
  foeHp: { first: 0.65, more: 0.03 },
  foeDamage: { first: 0.3, more: 0.035 },
} as const;

export const SECRET_LORD: EnemyType = "unblinking";

export const SECRET_AFTER = 10;

export const LEG_CALLS = { elite: 0.5, mini: 0.12, boss: 0.08 } as const;

export const LEG_KIND_NAME: Readonly<Record<LegKind, string>> = {
  hold: "Hold",
  hunt: "Hunt",
  duel: "Duel",
  lord: "Lord",
};

export const LEG_KIND_TEXT: Readonly<Record<LegKind, string>> = {
  hold: "Keep the crystal standing.",
  hunt: "Break three Rift gates.",
  duel: "Fell the mini boss.",
  lord: "Fell the boss.",
};

export const LEG_PAY_NAME: Readonly<Record<LegPay, string>> = {
  pact: "A Pact",
  technique: "Two techniques",
  mend: "Mending",
  gold: "Gold",
};

export const LEG_KINDS_AT: Readonly<Record<number, readonly LegKind[]>> = {
  1: ["hold", "hunt"],
  2: ["hold", "hunt"],
  3: ["duel", "hunt", "duel"],
  4: ["hold", "hunt", "duel"],
  5: ["duel", "hunt", "hold"],
  6: ["lord"],
};

export const DEEP_KINDS: readonly LegKind[] = ["hold", "hunt", "duel", "lord"];
