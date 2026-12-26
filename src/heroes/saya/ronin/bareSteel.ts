import { ascended, own } from "../../../combat";
import { hero } from "../../../game/state";
import type { Landed, MoveRun } from "../../../types/moves";
import { giveFocus } from "../shared/focus";

const CUTS_PER_PETAL = 4;

export interface BareState {
  sparks: number;
  sparkRun: MoveRun | null;
}

export const freshBare = (): BareState => ({ sparks: 0, sparkRun: null });

export const bareSteel = (): boolean => ascended("sa_asc_bare");

export function gatherSparks(hit: Landed): void {
  const state = own<BareState>();
  if (!bareSteel() || hero.run?.id !== hit.move || state.sparkRun === hero.run) {
    return;
  }
  state.sparkRun = hero.run;
  state.sparks++;
  if (state.sparks >= CUTS_PER_PETAL) {
    state.sparks = 0;
    giveFocus();
  }
}
