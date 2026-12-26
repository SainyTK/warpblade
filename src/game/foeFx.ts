import type { Tell } from "../types/duel";
import type { Effect } from "../types/effect";
import type { Enemy } from "../types/enemy";
import { game } from "./state";

const foeOwned = new WeakMap<Effect, Enemy | null>();
const foeTells = new WeakMap<Effect, Tell | null>();
let acting: Enemy | null = null;
let actingColor: Tell | null = null;
let ownerless = false;
let body: Enemy | null = null;

function scoped<T>(act: () => T, foe: Enemy | null, unowned: boolean, color: Tell | null): T {
  const outer = acting;
  const outerUnowned = ownerless;
  const outerColor = actingColor;
  acting = foe;
  ownerless = unowned;
  actingColor = color;
  try {
    return act();
  } finally {
    acting = outer;
    ownerless = outerUnowned;
    actingColor = outerColor;
  }
}

export function asFoe<T>(act: () => T, foe: Enemy | null, color: Tell | null = foe?.duel.tell ?? null): T {
  const from = game.fx.length;
  try {
    return scoped(act, foe, false, color);
  } finally {
    for (const effect of game.fx.slice(from)) {
      if (!foeOwned.has(effect)) {
        foeOwned.set(effect, foe);
        foeTells.set(effect, color);
      }
    }
  }
}

export const asNoFoe = <T>(act: () => T): T => scoped(act, null, true, null);

export const isFoeFx = (effect: Effect): boolean => foeOwned.has(effect);

export const fxOwner = (effect: Effect): Enemy | null => foeOwned.get(effect) ?? null;

export function fxTell(effect: Effect): Tell {
  const known = foeTells.get(effect);
  if (known) {
    return known;
  }
  const color = fxOwner(effect)?.duel.tell ?? "gold";
  foeTells.set(effect, color);
  return color;
}

export const actingTell = (): Tell | null => actingColor;

export const actingFoe = (): Enemy | null => acting;

export const noFoeActing = (): boolean => ownerless;

export function asBody<T>(act: () => T, foe: Enemy): T {
  const outer = body;
  body = foe;
  try {
    return asFoe(act, foe);
  } finally {
    body = outer;
  }
}

export const actingBody = (): Enemy | null => body;
