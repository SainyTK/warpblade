import {
  downHeld,
  evade,
  own,
  pressHeavy,
  pressLight,
  refuseCore,
  type StringSpec,
  spendBurst,
  start,
} from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { Button, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { landWithRounds } from "../shared/fired";
import { gunnerBegan, gunnerLanded, gunnerShape } from "../shared/gunner";
import { riteRounds } from "../shared/rites";
import { freshRounds, type RoundState, roundCap, roundsLeft, takeRound } from "../shared/rounds";
import { freshSmoke, type SmokeState, smokeAlpha, smoked, tickSmoke } from "../shared/smoke";
import { fireBeam, firePulse } from "./beam";
import {
  BRACE_FULL,
  type BraceState,
  beginBrace,
  bracedPace,
  braceMeets,
  bracing,
  freshBrace,
  tickBrace,
} from "./brace";
import { type ChargeState, chargeViews, freshCharges, tickCharges } from "./charges";
import { endPulse, feedEngine, firingOn, tickEngine } from "./engine";
import { crash, pyre, shellLanded, stepBlast } from "./heavyShells";
import { freshLoading, type LoadingState, loadingFor, loadTime, startLoading, tickLoading } from "./loading";
import { batteryStands } from "./mortar";
import { SIEGE_MOVES } from "./moves";
import { carryRound, emptyBreech, freshShells, type ShellState, shellName, shellNow } from "./shells";

interface SiegeState extends RoundState, ShellState, LoadingState, BraceState, ChargeState, SmokeState {}

const LOADING_PACE = 0.6;
const LAST_CUT = "cut2";

const spec = (): StringSpec => {
  const heavy = roundsLeft() > 0 ? "cannon" : "bash";
  return { lights: ["cut1", "cut2"], enders: [heavy], heavy, airLights: ["air1"], airHeavy: "crash" };
};

function pressCore(): boolean {
  if (loadingFor() !== null) {
    refuseCore();
    return true;
  }
  if ((hero.ground && downHeld()) || roundsLeft() < 1) {
    startLoading();
    return true;
  }
  return start("brace");
}

function pressSkill(): boolean {
  if (!batteryStands()) {
    return start("mortar");
  }
  if (roundsLeft() < 1) {
    refuseCore();
    return true;
  }
  return start("battery");
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(spec());
    case "heavy":
      return pressHeavy(spec());
    case "evade":
      return evade();
    case "core":
      return pressCore();
    case "skill":
      return pressSkill();
    case "burst":
      return spendBurst() && start("burst");
  }
}

function tick(dt: number): void {
  tickLoading(dt);
  tickBrace();
  tickEngine();
  tickCharges(dt);
  tickSmoke(dt);
  const busy = bracing() || firingOn() || hero.run?.id === "burst";
  if (roundsLeft() === 0 && loadingFor() === null && !busy) {
    startLoading();
  }
}

function loadBreech(run: MoveRun): void {
  emptyBreech();
  run.n = takeRound() ? 1 : 0;
  if (run.n > 0) {
    carryRound();
  }
}

function began(run: MoveRun): void {
  gunnerBegan(run);
  switch (run.id) {
    case "brace":
      beginBrace(run);
      break;
    case "beamFire":
    case "beamFull":
      fireBeam(run.n);
      break;
    case "beamHold":
      firePulse();
      break;
    case "cannon":
    case "crash":
      loadBreech(run);
      break;
    case "execute":
      if (riteRounds()) {
        own<LoadingState>().loading = null;
      }
      break;
  }
}

function ended(run: MoveRun, cut: boolean): void {
  endPulse(run, cut);
  if (run.id === "crash" && hero.ground && run.n > 0) {
    crash();
  }
}

export const SIEGE_GUNNER: HeroKit = {
  moves: SIEGE_MOVES,
  own: (): SiegeState => ({
    ...freshRounds(),
    ...freshShells(),
    ...freshLoading(),
    ...freshBrace(),
    ...freshCharges(),
    ...freshSmoke(),
  }),
  press,
  tick,
  began,
  ended,
  shape: (hit: HitSpec, run: MoveRun | null) => stepBlast(gunnerShape(hit, run), run),
  landed(hit: Landed) {
    gunnerLanded(hit, LAST_CUT);
    shellLanded(hit);
  },
  felled(hit: Landed) {
    pyre(hit);
    feedEngine(hit);
  },
  meets: braceMeets,
  landedOnFloor: landWithRounds,
  hidden: smoked,
  alpha: smokeAlpha,
  views: chargeViews,
  stands: () => (loadingFor() !== null && hero.state === "idle" ? { frame: "load" } : null),
  pace: () => (bracing() ? bracedPace() : loadingFor() !== null ? LOADING_PACE : 1),
  gauge: () => {
    const loading = loadingFor();
    if (loading !== null) {
      return { kind: "bar", label: "LOADING", value: loading, max: loadTime() };
    }
    const run = bracing();
    if (run) {
      return { kind: "bar", label: shellName(shellNow()), value: run.t, max: BRACE_FULL, lit: true };
    }
    return { kind: "pips", label: shellName(shellNow()), value: roundsLeft(), max: roundCap() };
  },
};
