import { ascended, heal, own } from "../../../combat";
import { progress } from "../../../game/state";
import type { FoeBlow } from "../../../types/moves";
import { rivalOf } from "./rival";

export interface DebtState {
  debt: number;
  fromRival: boolean;
}

export const freshDebt = (): DebtState => ({ debt: 0, fromRival: false });

export function noteStriker(blow: FoeBlow): void {
  own<DebtState>().fromRival = blow.foe !== null && blow.foe === rivalOf();
}

export function runUpDebt(damage: number): void {
  const state = own<DebtState>();
  if (ascended("ce_debt") && state.fromRival) {
    state.debt += damage;
  }
}

export function collectDebt(): void {
  const state = own<DebtState>();
  if (state.debt > 0) {
    heal(state.debt / progress.stats.hp);
    state.debt = 0;
  }
}
