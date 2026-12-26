import { own, tech } from "../../../../combat";
import type { Landed } from "../../../../types/moves";
import { fillTempo, tempoCap } from "../tempo";

export interface CoupState {
  coupFor: number;
}

export const freshCoup = (): CoupState => ({ coupFor: 0 });

const COUP_SECONDS = 3;

export function coupLanded(hit: Landed): void {
  if (hit.kind !== "execute" || hit.spec.weight !== "crush" || tech("ce_coup") === 0) {
    return;
  }
  fillTempo(tempoCap());
  own<CoupState>().coupFor = tech("ce_coup") > 1 ? COUP_SECONDS : 0;
}

export const coupHolds = (): boolean => own<CoupState>().coupFor > 0;

export function tickCoup(dt: number): void {
  const state = own<CoupState>();
  state.coupFor = Math.max(0, state.coupFor - dt);
}
