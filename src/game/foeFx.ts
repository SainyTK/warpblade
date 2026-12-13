import type { Effect } from "../types/effect";
import type { Enemy } from "../types/enemy";
import { game } from "./state";

const foeOwned = new WeakMap<Effect, Enemy | null>();
let acting: Enemy | null = null;

export function asFoe<T>(act: () => T, foe: Enemy | null): T {
  const outer = acting;
  acting = foe;
  const from = game.fx.length;
  try {
    return act();
  } finally {
    for (let i = from; i < game.fx.length; i++) foeOwned.set(game.fx[i], foe);
    acting = outer;
  }
}

export const isFoeFx = (effect: Effect): boolean => foeOwned.has(effect);

export const fxOwner = (effect: Effect): Enemy | null => foeOwned.get(effect) ?? null;

export const actingFoe = (): Enemy | null => acting;
