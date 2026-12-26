import { ascended, heal, own } from "../../../combat";
import { hero, progress } from "../../../game/state";
import type { MoveRun } from "../../../types/moves";
import { gainWrath } from "./wrath";

const PRICE = { hp: 0.03, wrath: 20, heal: 0.02, foes: 6 } as const;

export interface PriceState {
  paidRun: MoveRun | null;
}

export const freshPrice = (): PriceState => ({ paidRun: null });

export function payInBlood(run: MoveRun): void {
  const state = own<PriceState>();
  if (!ascended("al_price") || run.id !== "cleave" || state.paidRun === run) {
    return;
  }
  state.paidRun = run;
  hero.hp = Math.max(1, hero.hp - progress.stats.hp * PRICE.hp);
  gainWrath(PRICE.wrath);
}

export function drinkQuake(struck: number): void {
  if (ascended("al_price")) {
    heal(PRICE.heal * Math.min(PRICE.foes, struck));
  }
}
