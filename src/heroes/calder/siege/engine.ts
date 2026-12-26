import { buttonHeld, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { Landed, MoveRun } from "../../../types/moves";
import { loadRounds, takeRound } from "../shared/rounds";
import { carryRound, emptyBreech } from "./shells";

const PULSE = "beamHold";
const FULL_BEAM = "beamFull";
const FIRST_AFTER = 0.18;
const FED = 2;

export const firingOn = (): boolean => hero.run?.id === PULSE;

export function pulseOn(): boolean {
  if (tech("ca_si_engine") === 0 || !buttonHeld("core")) {
    return false;
  }
  emptyBreech();
  if (!takeRound()) {
    return false;
  }
  carryRound();
  return start(PULSE, { face: hero.face });
}

export function tickEngine(): void {
  const run = hero.run;
  if (run?.id === FULL_BEAM && run.t >= FIRST_AFTER) {
    pulseOn();
  }
}

export function endPulse(run: MoveRun, cut: boolean): void {
  if (run.id === PULSE && !cut) {
    pulseOn();
  }
}

export function feedEngine(hit: Landed): void {
  if (hit.move === "engine" && tech("ca_si_engine") > 1) {
    loadRounds(FED);
  }
}
