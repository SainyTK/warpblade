import { CARD_WEIGHT, PICK_COUNT, TECHNIQUE_RANKS } from "../constants/growth";
import type { Build, Card, PickKind } from "../types/build";
import type { CharacterDef } from "../types/character";
import type { TechniqueDef } from "../types/form";
import type { FormId } from "../types/heroSheet";
import { ascensionsOf, BASE_FORM, techniquesOf } from "./forms";
import type { Rng } from "./rng";

export interface CardView {
  hero: CharacterDef;
  form: FormId;
  build: Build;
  secretOpen: (form: FormId) => boolean;
  deepOpen: (form: FormId) => boolean;
  count: number;
}

interface Weighted {
  card: Card;
  weight: number;
}

const REST: Card = { type: "rest", id: "rest" };

export const cardKey = (card: Card): string => `${card.type}:${card.id}`;

function techniqueWeight(t: TechniqueDef, held: number): number {
  if (held) {
    return CARD_WEIGHT.second;
  }
  if (t.needs) {
    return CARD_WEIGHT.keystone;
  }
  return t.form === undefined ? CARD_WEIGHT.fresh : CARD_WEIGHT.ownClass;
}

const dealable = (v: CardView, t: TechniqueDef): boolean =>
  (v.build.techniques[t.id] ?? 0) < TECHNIQUE_RANKS &&
  !v.build.banished.includes(t.id) &&
  (t.needs?.every((id) => (v.build.techniques[id] ?? 0) > 0) ?? true) &&
  (!t.secret || v.secretOpen(t.form ?? v.form)) &&
  (!t.deep || v.deepOpen(t.form ?? v.form));

function techniquePool(v: CardView): Weighted[] {
  return techniquesOf(v.hero, v.form)
    .filter((t) => dealable(v, t))
    .map((t) => {
      const held = v.build.techniques[t.id] ?? 0;
      return { card: { type: "technique", id: t.id, rank: held + 1 }, weight: techniqueWeight(t, held) };
    });
}

export const availableCards = (v: CardView): Card[] => techniquePool(v).map((w) => w.card);

function drawWeighted(pool: readonly Weighted[], count: number, rng: Rng): Card[] {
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

export function dealTechniques(v: CardView, rng: Rng, without: readonly string[] = []): Card[] {
  const pool = techniquePool(v).filter((w) => !without.includes(w.card.id));
  const hand = drawWeighted(pool, v.count, rng);
  return hand.length < v.count ? [...hand, REST] : hand;
}

export const classCards = (c: CharacterDef): Card[] => c.forms.classes.map((f) => ({ type: "class", id: f.id }));

export const ascensionCards = (c: CharacterDef, form: FormId): Card[] =>
  ascensionsOf(c, form).map((a) => ({ type: "ascension", id: a.id }));

export function pickKindOf(kind: PickKind, v: Pick<CardView, "form" | "build">): PickKind {
  if (kind === "class" && v.form !== BASE_FORM) {
    return "technique";
  }
  if (kind === "ascension" && (v.form === BASE_FORM || v.build.ascension !== null)) {
    return "technique";
  }
  return kind;
}

export function dealPick(kind: PickKind, v: CardView, rng: Rng, without: readonly string[] = []): Card[] {
  const shown = pickKindOf(kind, v);
  if (shown === "class") {
    return classCards(v.hero);
  }
  if (shown === "ascension") {
    return rng.shuffle(ascensionCards(v.hero, v.form)).slice(0, PICK_COUNT);
  }
  return dealTechniques(v, rng, without);
}
