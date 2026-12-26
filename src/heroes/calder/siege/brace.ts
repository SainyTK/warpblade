import { ascended, own, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { BlowAnswer, FoeBlow, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { chestY, muzzleX } from "../shared/aim";
import { takeRound } from "../shared/rounds";
import { FULL_LEVEL } from "./beam";
import { carryRound, emptyBreech, shellRamp } from "./shells";

const STEP = 0.4;
const FULL_TIME = 1.2;
const SOAK = 0.5;
const GLOW_LIFE = 0.03;
const COUNTER_WITHIN = 0.18;

export interface BraceState {
  answering: boolean;
}

export const freshBrace = (): BraceState => ({ answering: false });

export const BRACE_FULL = FULL_TIME;

export const bracing = (): MoveRun | null => (hero.run?.id === "brace" ? hero.run : null);

function stepUp(run: MoveRun): void {
  run.n++;
  sfx.chargeStep(run.n);
  vfx({ kind: "ring", x: muzzleX(20), y: chestY(), ramp: shellRamp(), radius: 10 + run.n * 6, life: 0.16, bend: 0.2 });
}

export function beginBrace(run: MoveRun): void {
  emptyBreech();
  run.n = takeRound() ? 1 : 0;
  if (run.n > 0) {
    carryRound();
  }
}

function release(run: MoveRun): void {
  start(run.n >= FULL_LEVEL ? "beamFull" : "beamFire", { n: Math.max(1, run.n), face: hero.face });
}

export function tickBrace(): void {
  const run = bracing();
  const state = own<BraceState>();
  if (state.answering) {
    state.answering = false;
    start("beamFull", { n: FULL_LEVEL, face: hero.face });
    return;
  }
  if (!run) {
    return;
  }
  const wanted = Math.min(FULL_LEVEL, 1 + Math.floor(run.t / STEP));
  if (run.n < wanted && takeRound()) {
    carryRound();
    stepUp(run);
  }
  vfx({
    kind: "book",
    book: "orb",
    x: muzzleX(20),
    y: chestY(),
    ramp: shellRamp(),
    size: 8 + run.n * 5,
    life: GLOW_LIFE,
  });
  if (!run.held || run.t >= FULL_TIME) {
    release(run);
  }
}

const fromFront = (blow: FoeBlow): boolean => Math.sign(blow.fromX - hero.x) !== -hero.face;

export function braceMeets(blow: FoeBlow): BlowAnswer {
  const run = bracing();
  if (!run || !fromFront(blow)) {
    return null;
  }
  if (blow.red) {
    return ascended("ca_juggernaut") ? { kind: "soak", share: SOAK } : null;
  }
  const counters = tech("ca_si_counter");
  if (counters > 0 && run.t <= COUNTER_WITHIN) {
    own<BraceState>().answering = counters > 1;
    return { kind: "counter" };
  }
  const filled = tech("ca_si_brace") > 1 ? FULL_LEVEL : Math.min(FULL_LEVEL, run.n + 1);
  while (run.n < filled) {
    stepUp(run);
  }
  run.t = Math.max(run.t, (run.n - 1) * STEP);
  sfx.block();
  return tech("ca_si_brace") > 0 ? { kind: "stop" } : { kind: "soak", share: SOAK };
}

export const bracedPace = (): number => (ascended("ca_juggernaut") ? 0.4 : 0);
