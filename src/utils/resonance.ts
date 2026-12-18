import { ELEMENT_ORDER } from "../constants/elements";
import { ATTUNEMENT, FLOW, MASTERY } from "../constants/growth";
import {
  BLAZE,
  ELEMENT_STATS,
  FROST,
  FUSION_RANK,
  FUSIONS,
  type FusionId,
  RESONANCE_FIGURE,
  RESONANCE_WEIGHT,
  STORM,
  VENOM,
  VOID,
} from "../constants/resonance";
import type { ArtDef } from "../types/art";
import type { Build, BuildStats } from "../types/build";
import type { ArtId, ElementId } from "../types/campaign";
import type { CharacterDef } from "../types/character";
import { clamp } from "./math";

export type Ranks = Record<ElementId, number>;

export const emptyRanks = (): Ranks => ({ blaze: 0, frost: 0, storm: 0, venom: 0, void: 0 });

export function resonanceRanks(b: Build, c: CharacterDef, arts: Readonly<Record<ArtId, ArtDef>>): Ranks {
  const ranks = emptyRanks();
  for (const skill of c.skills) {
    const level = b.skills[skill.id] ?? 0;
    if (!level) continue;
    ranks[skill.element] += level * RESONANCE_WEIGHT.skillLevel;
    if (b.evolved.includes(skill.id)) ranks[skill.element] += RESONANCE_WEIGHT.evolved;
    ranks[skill.element] += (b.mastery[skill.id] ?? 0) * MASTERY.resonance;
  }
  for (const [element, level] of Object.entries(b.attunement) as [ElementId, number][]) {
    ranks[element] += level * ATTUNEMENT.resonance;
  }
  for (const [id, level] of Object.entries(b.arts) as [ArtId, number][]) {
    ranks[arts[id].element] += level * RESONANCE_WEIGHT.artLevel;
  }
  return ranks;
}

export function activeFusions(ranks: Ranks): FusionId[] {
  return FUSIONS.filter((f) => ranks[f.pair[0]] >= FUSION_RANK && ranks[f.pair[1]] >= FUSION_RANK).map((f) => f.id);
}

export function strongestElements(ranks: Ranks): ElementId[] {
  return ELEMENT_ORDER.filter((id) => ranks[id] > 0).sort((a, b) => ranks[b] - ranks[a]);
}

export function resonanceStats(ranks: Ranks): BuildStats {
  return {
    might: 1,
    cooldown: Math.max(ELEMENT_STATS.fewestCooldown, 1 - ELEMENT_STATS.stormCooldown * ranks.storm),
    amount: Math.floor(ranks.void / ELEMENT_STATS.voidAmountRanks),
    area: 1 + ELEMENT_STATS.blazeArea * ranks.blaze,
    duration: 1 + ELEMENT_STATS.frostDuration * ranks.frost,
    speed: 1 + ELEMENT_STATS.stormSpeed * ranks.storm,
    luck: 1,
    growth: 1,
    vigor: 1,
    crit: ELEMENT_STATS.venomCrit * ranks.venom,
    move: 1,
    flowCap: FLOW.cap,
  };
}

export function resonanceFigure(element: ElementId, rank: number): number {
  switch (element) {
    case "blaze":
      return BLAZE.tickShare + BLAZE.tickSharePerRank * rank;
    case "frost":
      return Math.max(FROST.fewestHitsToFreeze, Math.round(FROST.baseHitsToFreeze - FROST.hitsPerRank * rank));
    case "storm":
      return clamp(STORM.chance + STORM.chancePerRank * rank);
    case "venom":
      return Math.round(VENOM.baseStacks + VENOM.stacksPerRank * rank);
    case "void":
      return Math.min(VOID.mostChance, VOID.chance + VOID.chancePerRank * rank);
  }
}

function figureText(element: ElementId, rank: number): string {
  const value = resonanceFigure(element, rank);
  return RESONANCE_FIGURE[element].percent ? `${Math.round(value * 100)}%` : `${value}`;
}

export function resonanceStep(element: ElementId, before: number, after: number): string {
  const { label, suffix } = RESONANCE_FIGURE[element];
  const from = figureText(element, before);
  const to = figureText(element, after);
  if (before > 0 && from === to) {
    return `${label} ${to}${suffix}, no change yet`;
  }
  const figures = before > 0 ? `${from} to ${to}` : to;
  return `${label} ${figures}${suffix}`;
}
