import { ATTUNEMENT, CARD_WEIGHT, CHARGE_RANK, PICK_COUNT, SKILL_MAX_LEVEL } from "../constants/growth";
import { ARTS } from "../stages/arts";
import type { Build, Card } from "../types/build";
import type { ArtId, ElementId } from "../types/campaign";
import type { CharacterDef } from "../types/character";
import type { Boon, SkillRole } from "../types/skill";
import { skillSlots } from "./cardSupply";
import { type Ranks, resonanceRanks } from "./resonance";
import type { Rng } from "./rng";
import { nextRankLevel, skillOf, skillRank } from "./skills";

export interface CardView {
  build: Build;
  level: number;
  charged: boolean;
  isAvailable?: (skillId: string) => boolean;
}

/** a card offered with its weight in the draw */
interface Weighted {
  card: Card;
  weight: number;
}

const ART_MAX_LEVEL = 5;

const allAvailable = (): boolean => true;

export const cardKey = (card: Card): string => `${card.type}:${card.id}`;

const skillCount = (b: Build): number => Object.keys(b.skills).length;

/** an ultimate skill held already: no other is dealt */
const holdsUltimate = (c: CharacterDef, b: Build): boolean =>
  c.skills.some((s) => s.kind === "ultimate" && b.skills[s.id]);

const pullOf = (ranks: Ranks, element: ElementId): number => 1 + CARD_WEIGHT.resonancePull * ranks[element];

function skillCards(c: CharacterDef, v: CardView, ranks: Ranks): Weighted[] {
  const b = v.build;
  const out: Weighted[] = [];
  const full = skillCount(b) >= skillSlots(v.level);
  const ultimate = holdsUltimate(c, b);
  const isAvailable = v.isAvailable ?? allAvailable;
  for (const s of c.skills) {
    const level = b.skills[s.id] ?? 0;
    const pull = pullOf(ranks, s.element);
    if (level >= SKILL_MAX_LEVEL) continue;
    if (level) {
      out.push({
        card: { type: "skill", id: s.id, level: nextRankLevel(level) },
        weight: CARD_WEIGHT.skillLevel * pull,
      });
    } else if (!full && !(s.kind === "ultimate" && ultimate) && isAvailable(s.id)) {
      out.push({ card: { type: "skill", id: s.id, level: nextRankLevel(level) }, weight: CARD_WEIGHT.newSkill * pull });
    }
  }
  return out;
}

function artCards(b: Build): Weighted[] {
  const out: Weighted[] = [];
  for (const [id, level] of Object.entries(b.arts) as [ArtId, number][]) {
    if (!level || level >= ART_MAX_LEVEL || !(id in ARTS)) continue;
    out.push({ card: { type: "art", id, level: level + 1 }, weight: CARD_WEIGHT.artLevel });
  }
  return out;
}

function chargeCards(v: CardView): Weighted[] {
  const rank = v.build.chargeRank;
  if (!v.charged || rank >= CHARGE_RANK.ranks) return [];
  return [{ card: { type: "charge", id: "rank", level: rank + 1 }, weight: CARD_WEIGHT.chargeRank }];
}

function attunementCards(b: Build, ranks: Ranks): Weighted[] {
  const out: Weighted[] = [];
  for (const element of Object.keys(ranks) as ElementId[]) {
    const level = b.attunement[element] ?? 0;
    if (ranks[element] - level * ATTUNEMENT.resonance <= 0 || level >= ATTUNEMENT.levels) continue;
    out.push({ card: { type: "attunement", id: element, level: level + 1 }, weight: CARD_WEIGHT.attunement });
  }
  return out;
}

function weightedCards(c: CharacterDef, v: CardView): Weighted[] {
  const ranks = resonanceRanks(v.build, c, ARTS);
  return [...skillCards(c, v, ranks), ...artCards(v.build), ...chargeCards(v), ...attunementCards(v.build, ranks)];
}

export function availableCards(c: CharacterDef, v: CardView): Card[] {
  return weightedCards(c, v)
    .map((w) => w.card)
    .filter((card) => !v.build.banished.includes(cardKey(card)));
}

/** draw up to `count` cards by weight, without repeats */
function drawWeighted(pool: Weighted[], count: number, rng: Rng): Card[] {
  const left = [...pool];
  const out: Card[] = [];
  while (out.length < count && left.length) {
    const total = left.reduce((sum, w) => sum + w.weight, 0);
    let roll = rng.next() * total;
    let i = 0;
    while (i < left.length - 1 && roll >= left[i].weight) {
      roll -= left[i].weight;
      i++;
    }
    out.push(left[i].card);
    left.splice(i, 1);
  }
  return out;
}

const isNewSkill = (card: Card): boolean => card.type === "skill" && skillRank(card.level) === 1;
const isRankUp = (card: Card): boolean => card.type === "skill" && skillRank(card.level) > 1;

/** cards in a pick: three, and a fourth at `1 - 1/luck` */
export const cardCount = (luck: number, rng: Rng): number => PICK_COUNT + (rng.chance(1 - 1 / luck) ? 1 : 0);

/** the threat a card answers: a skill's main role, or `build` for every card that is not a skill */
type Lane = SkillRole | "build";

const laneOf = (c: CharacterDef, card: Card): Lane =>
  card.type === "skill" ? (skillOf(c, card.id)?.roles[0] ?? "build") : "build";

/** a pick deals one new skill and one rank of a held skill whenever both are open, so it always weighs wide against
 *  deep, and every card answers a different threat while the pool allows it, so taking one leaves the others
 *  unanswered; the other cards are drawn by weight */
export function dealCards(
  c: CharacterDef,
  v: CardView,
  rng: Rng,
  count: number,
  boons: readonly Boon[],
  without: readonly string[] = [],
): Card[] {
  const open = (w: Weighted): boolean => {
    const key = cardKey(w.card);
    return !v.build.banished.includes(key) && !without.includes(key);
  };
  const fill = boons.map((boon): Card => ({ type: "boon", id: boon.id }));
  const pool = weightedCards(c, v).filter(open);
  const hand: Card[] = [];
  const lanes = new Set<Lane>();
  const take = (fits: (card: Card) => boolean): void => {
    const left = pool.filter((w) => !hand.includes(w.card) && fits(w.card));
    const fresh = left.filter((w) => !lanes.has(laneOf(c, w.card)));
    const [card] = drawWeighted(fresh.length ? fresh : left, 1, rng);
    if (!card) return;
    hand.push(card);
    lanes.add(laneOf(c, card));
  };
  take(isNewSkill);
  take(isRankUp);
  while (hand.length < Math.min(count, pool.length)) take(() => true);
  return [...rng.shuffle(hand), ...fill].slice(0, count);
}
