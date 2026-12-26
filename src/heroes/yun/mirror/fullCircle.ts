import { formRamp, own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { HitSpec, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { CHAIN_MOST, type CrashState, crashChain } from "./crash";

const SUNDER = "sunder";
const PER_CRASH = 1 / 3;
const FULL_RUN = 1;
const FULL_BREAKS = 3;
const CHEST = 18;

export function spendCrashes(run: MoveRun): void {
  const crashes = crashChain();
  if (run.id !== SUNDER || crashes === 0 || tech("yu_mi_spend") === 0) {
    return;
  }
  own<CrashState>().chain = 0;
  run.power *= 1 + PER_CRASH * crashes;
  run.n = crashes === CHAIN_MOST && tech("yu_mi_spend") > 1 ? FULL_RUN : 0;
  vfx({
    kind: "ring",
    x: hero.x,
    y: hero.y - CHEST,
    ramp: formRamp(),
    radius: 24 + crashes * 8,
    life: 0.3,
    bend: 0.5,
  });
  sfx.chime(crashes + 3);
}

export const breakFull = (spec: HitSpec, run: MoveRun): HitSpec =>
  run.id === SUNDER && run.n === FULL_RUN ? { ...spec, breaks: (spec.breaks ?? 0) + FULL_BREAKS } : spec;
