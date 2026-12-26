import { addObject, own, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import type { HitSpec, Landed, MoveRun } from "../../../../types/moves";
import { stab } from "../lunge";
import { gainTempo, spendTempo, tempoCap } from "../tempo";

export interface WaltzState {
  airRun: MoveRun | null;
}

export const freshWaltz = (): WaltzState => ({ airRun: null });

const STAB_EVERY = 0.04;
const POWER_PER_TEMPO = 0.25;
const AIR_THRUSTS: ReadonlySet<string> = new Set(["air1", "air2"]);

export function waltzLanded(hit: Landed): void {
  const run = hero.run;
  const state = own<WaltzState>();
  if (tech("ce_air") === 0 || !run || state.airRun === run || hit.move !== run.id || !AIR_THRUSTS.has(run.id)) {
    return;
  }
  state.airRun = run;
  gainTempo(tempoCap());
}

export const airTempo = (): number => (tech("ce_air") > 1 ? spendTempo() : 0);

export function airStabs(run: MoveRun): void {
  let k = 0;
  let next = 0;
  if (run.n === 0) {
    return;
  }
  addObject({
    step(dt) {
      next -= dt;
      if (next <= 0) {
        stab(k);
        k++;
        next = STAB_EVERY;
      }
      return k < run.n;
    },
  });
}

export const waltzShape = (spec: HitSpec, run: MoveRun): HitSpec =>
  run.id === "airLunge" && run.n > 0 ? { ...spec, power: spec.power * (1 + POWER_PER_TEMPO * run.n) } : spec;
