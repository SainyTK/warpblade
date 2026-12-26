import { own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveRun } from "../../../types/moves";
import { giveHalo, inEclipse, stretchEclipse } from "./halo";

const HALO_PER_FOE = 14;
const SECONDS = 0.5;
const MOST_SECONDS = 3;

export interface TradeState {
  tradedIn: MoveRun | null;
}

export const freshTrade = (): TradeState => ({ tradedIn: null });

export function tradeCut(): void {
  if (!inEclipse()) {
    giveHalo(tech("ve_ed_trade") > 0 ? HALO_PER_FOE : 0);
    return;
  }
  const state = own<TradeState>();
  if (tech("ve_ed_trade") < 2 || state.tradedIn === hero.run) {
    return;
  }
  state.tradedIn = hero.run;
  stretchEclipse(SECONDS, MOST_SECONDS);
}
