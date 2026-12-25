import type { Effect } from "../types/effect";
import type { Enemy } from "../types/enemy";
import { game } from "./state";

const foeOwned = new WeakMap<Effect, Enemy | null>();
let acting: Enemy | null = null;
let ownerless = false;
let body: Enemy | null = null;

function scoped<T>(act: () => T, foe: Enemy | null, unowned: boolean): T {
  const outer = acting;
  const outerUnowned = ownerless;
  acting = foe;
  ownerless = unowned;
  try {
    return act();
  } finally {
    acting = outer;
    ownerless = outerUnowned;
  }
}

export function asFoe<T>(act: () => T, foe: Enemy | null): T {
  const from = game.fx.length;
  try {
    return scoped(act, foe, false);
  } finally {
    for (let i = from; i < game.fx.length; i++) foeOwned.set(game.fx[i], foe);
  }
}

export const asNoFoe = <T>(act: () => T): T => scoped(act, null, true);

export const isFoeFx = (effect: Effect): boolean => foeOwned.has(effect);

export const fxOwner = (effect: Effect): Enemy | null => foeOwned.get(effect) ?? null;

export const actingFoe = (): Enemy | null => acting;

export const noFoeActing = (): boolean => ownerless;

/** run a foe's own body for a step, so a blow it lands is told from its shots */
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
