import { breakFoe, own, tech } from "../../../combat";
import type { Enemy } from "../../../types/enemy";
import type { Landed } from "../../../types/moves";
import { swordsOut } from "../shared/swords";

const RECALL = "recall";
const PER_SWORD = 0.1;
const FIFTH = 5;
const FIFTH_BREAKS = 2;
const PER_NAIL = 0.1;
const MOST_NAILS = 5;

export interface CrossState {
  recallCuts: Map<Enemy, number>;
  blowTag: string | undefined;
}

export const freshCross = (): CrossState => ({ recallCuts: new Map(), blowTag: undefined });

export function beginCrossing(): void {
  own<CrossState>().recallCuts = new Map();
}

export function crossingGain(foe: Enemy): number {
  const state = own<CrossState>();
  if (state.blowTag !== RECALL || tech("yu_im_cross") === 0) {
    return 1;
  }
  return 1 + PER_SWORD * (state.recallCuts.get(foe) ?? 0);
}

export function countCrossing(hit: Landed): void {
  if (hit.spec.tag !== RECALL) {
    return;
  }
  const { recallCuts } = own<CrossState>();
  const cuts = (recallCuts.get(hit.foe) ?? 0) + 1;
  recallCuts.set(hit.foe, cuts);
  if (cuts === FIFTH && tech("yu_im_cross") > 1 && !hit.killed) {
    breakFoe(hit.foe, FIFTH_BREAKS);
  }
}

export function nailedGain(foe: Enemy): number {
  if (tech("yu_im_nail") < 2) {
    return 1;
  }
  const nails = swordsOut().filter((sword) => sword.mode === "planted" && sword.foe === foe).length;
  return 1 + PER_NAIL * Math.min(MOST_NAILS, nails);
}
