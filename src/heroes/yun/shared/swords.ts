import { own } from "../../../combat";
import type { FlyingSword } from "./flyingSword";

export interface SwordState {
  swords: FlyingSword[];
}

export const freshSwords = (): SwordState => ({ swords: [] });

export const swordsOut = (): readonly FlyingSword[] => own<SwordState>().swords;

export const swordsIn = (cap: number): number => Math.max(0, cap - swordsOut().length);

export const plantedSwords = (): FlyingSword[] => swordsOut().filter((s) => s.mode === "planted");

export const callable = (): FlyingSword[] => swordsOut().filter((s) => s.mode !== "returning");

export function keepSword(sword: FlyingSword): void {
  const state = own<SwordState>();
  state.swords = [...state.swords, sword];
}

export function forgetSword(sword: FlyingSword): void {
  const state = own<SwordState>();
  state.swords = state.swords.filter((s) => s !== sword);
}
