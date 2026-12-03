import type { Effect } from "../types/effect";
import { game } from "./state";

const foeOwned = new WeakSet<Effect>();

export function asFoe<T>(act: () => T): T {
  const from = game.fx.length;
  const result = act();
  for (let i = from; i < game.fx.length; i++) foeOwned.add(game.fx[i]);
  return result;
}

export const isFoeFx = (effect: Effect): boolean => foeOwned.has(effect);
