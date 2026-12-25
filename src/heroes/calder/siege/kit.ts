import {
  downHeld,
  evade,
  own,
  pressHeavy,
  pressLight,
  refuseCore,
  type StringSpec,
  slam,
  spendBurst,
  start,
  strikeAround,
  strikeFoe,
  tech,
} from "../../../combat";
import { ignite } from "../../../game/enemies/burn";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { Button, Landed, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { riteRounds } from "../shared/rites";
import { freshRounds, type RoundState, roundCap, roundsLeft, takeRound } from "../shared/rounds";
import { fireBeam } from "./beam";
import { BRACE_FULL, beginBrace, bracedPace, braceMeets, bracing, tickBrace } from "./brace";
import { freshLoading, type LoadingState, loadingFor, loadTime, startLoading, tickLoading } from "./loading";
import { SIEGE_MOVES } from "./moves";
import { applyShell, freshShells, type ShellState, shellName, shellNow, shellRamp } from "./shells";

interface SiegeState extends RoundState, ShellState, LoadingState {}

const LOADING_PACE = 0.6;
const SHELL_LEVEL = 2;
const CRASH = { radius: 44, power: 2.4, push: 160 } as const;
const SHATTER = { power: 3, breaks: 2 } as const;
const PYRE = { radius: 40, power: 1.2, burn: 2 } as const;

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
      return start("mortar");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function tick(dt: number): void {
  tickLoading(dt);
  tickBrace();
  if (roundsLeft() === 0 && loadingFor() === null && !bracing() && hero.run?.id !== "burst") {
    startLoading();
  }
}

function began(run: MoveRun): void {
  if (run.id === "brace") {
    beginBrace(run);
  }
  if (run.id === "beamFire" || run.id === "beamFull") {
    fireBeam(run.n);
  }
  if (run.id === "execute" && riteRounds()) {
    own<LoadingState>().loading = null;
  }
  if (run.id === "cannon" || run.id === "crash") {
    run.n = takeRound() ? 1 : 0;
  }
}

function ended(run: MoveRun): void {
  if (run.id !== "crash" || !hero.ground || run.n === 0) {
    return;
  }
  const hits = strikeAround(
    hero.x,
    hero.y - 10,
    CRASH.radius,
    { power: CRASH.power, breaks: 1, push: CRASH.push },
    { kind: "heavy", move: "crash" },
  );
  applyShell(
    hits.map((h) => h.foe),
    SHELL_LEVEL,
  );
  slam(hero.x, hero.y, 64, shellRamp());
}

function shatter(hit: Landed): void {
  hit.foe.frozen = 0;
  const [x, y] = enemyCenter(hit.foe);
  vfx({ kind: "book", book: "shards", x, y, ramp: shellRamp("ice"), size: 60, life: 0.3 });
  strikeFoe(
    hit.foe,
    { power: SHATTER.power, breaks: SHATTER.breaks, weight: "crush" },
    { kind: "core", move: "shatter" },
  );
}

function landed(hit: Landed): void {
  if (hit.kind !== "heavy") {
    return;
  }
  if (hit.foe.frozen > 0 && tech("ca_si_ice") > 1 && !hit.killed) {
    shatter(hit);
  }
  if (hit.move === "cannon" && hero.run?.id === "cannon" && hero.run.n > 0) {
    applyShell([hit.foe], SHELL_LEVEL);
  }
}

function felled(hit: Landed): void {
  if (hit.foe.burn <= 0 || tech("ca_si_fire") < 2) {
    return;
  }
  const [x, y] = enemyCenter(hit.foe);
  vfx({ kind: "book", book: "flame", x, y, ramp: shellRamp("fire"), size: PYRE.radius * 2, life: 0.3 });
  const hits = strikeAround(
    x,
    y,
    PYRE.radius,
    { power: PYRE.power, breaks: 0.5, push: 60 },
    { kind: "core", move: "pyre", but: new Set([hit.foe]) },
  );
  for (const { foe } of hits) {
    ignite(foe, PYRE.burn);
  }
}

export const SIEGE_GUNNER: HeroKit = {
  moves: SIEGE_MOVES,
  own: (): SiegeState => ({ ...freshRounds(), ...freshShells(), ...freshLoading() }),
  press,
  tick,
  began,
  ended,
  landed,
  felled,
  meets: braceMeets,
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
