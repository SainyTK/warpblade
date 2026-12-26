import { own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { Landed } from "../../../types/moves";
import { fillTempo, tempoCap } from "../shared/tempo";
import { nameRival, nearestTo } from "./rival";

export interface QuarrelState {
  quarrel: number;
  quarrelFor: number;
}

export const freshQuarrel = (): QuarrelState => ({ quarrel: 0, quarrelFor: 0 });

const QUARREL = { seconds: 4, harder: 0.25, most: 4 } as const;

const lunging = (): boolean => hero.run?.id.startsWith("lunge") ?? false;

export function quarrelOn(hit: Landed): void {
  if (tech("ce_c_quarrel") === 0 || !hit.killed || !lunging() || hit.kind !== "heavy") {
    return;
  }
  const next = nearestTo(hit.foe.x);
  if (!next) {
    return;
  }
  nameRival(next);
  fillTempo(tempoCap());
  const state = own<QuarrelState>();
  state.quarrel = Math.min(QUARREL.most, state.quarrel + 1);
  state.quarrelFor = QUARREL.seconds;
}

export const quarrelShare = (): number =>
  tech("ce_c_quarrel") > 1 && lunging() ? 1 + QUARREL.harder * own<QuarrelState>().quarrel : 1;

export function tickQuarrel(dt: number): void {
  const state = own<QuarrelState>();
  state.quarrelFor -= dt;
  if (state.quarrelFor <= 0) {
    state.quarrel = 0;
  }
}
