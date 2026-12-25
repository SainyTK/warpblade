import {
  ascended,
  book,
  evade,
  pressHeavy,
  pressLight,
  type StringSpec,
  spendBurst,
  start,
  tech,
} from "../../../combat";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { type AegisState, freshAegis, meetDome } from "../shared/aegis";
import { type CallState, freshCall, tickCall } from "../shared/call";
import { carry, dropCarried } from "../shared/charge";
import { meetCharge } from "../shared/chargeGuard";
import {
  freshGuard,
  type GuardRules,
  type GuardState,
  guarding,
  guardPace,
  meetGuard,
  meetRim,
  raiseGuard,
  tickGuard,
} from "../shared/guard";
import { judgementBlow, tickJudgement } from "../shared/judgement";
import { freshOath, OATH, type OathState, oathGauge, tickOath } from "../shared/oath";
import { plungeLands } from "../shared/plunge";
import { rebuke } from "../shared/rebuke";
import { landedShared, shapeShared } from "../shared/techniques";
import { freshHallow, type HallowState, heroHallowed, layPatch, tickHallow } from "./hallowed";
import { lightwardenMoves } from "./moves";
import { callPillars } from "./pillars";

type LightwardenState = OathState & GuardState & AegisState & HallowState & CallState;

const CALL = { reach: 170, around: false } as const;

const STRING: StringSpec = {
  lights: ["cut1", "cut2", "cut3"],
  enders: ["bash"],
  heavy: "bash",
  airLights: ["air1", "air2"],
  airHeavy: "plunge",
};

const RIM: ReadonlySet<string> = new Set(["cut1", "cut2"]);
const CUTS: ReadonlySet<string> = new Set(["cut1", "cut2", "cut3"]);
const HALLOWED_CUT = { reach: 22, power: 1.2 } as const;
const PILLAR = { power: 1.4, perOath: 0.02, sunfall: 1.2 } as const;
const DAWN_PATCH = 2.2;

const RULES: GuardRules = {
  perfect: 0.24,
  turn: 0.45,
  red: 0.5,
  pace: 0,
  armed: () => true,
  holdsRed: () => ascended("al_sanctuary") && heroHallowed(),
  stopped(_, perfect) {
    layPatch(hero.x, hero.y);
    if (!perfect) {
      return;
    }
    rebuke();
    if (ascended("al_sunfall")) {
      callPillars(PILLAR.sunfall, 1);
    }
  },
};

const CHARGE_RULES = {
  slammed(x: number, foes: readonly Enemy[]): void {
    if (foes.length > 0) {
      layPatch(x, hero.y);
    }
  },
};

const MOVES = lightwardenMoves({
  judged: (spent) => callPillars(PILLAR.power + PILLAR.perOath * spent, spent >= OATH.mark ? 2 : 1),
  dawnFell: () => layPatch(hero.x, hero.y, DAWN_PATCH),
});

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(STRING);
    case "heavy":
      return pressHeavy(STRING);
    case "evade":
      return evade(tech("al_charge") > 0 ? "chargeLong" : "charge");
    case "core":
      return raiseGuard(RULES);
    case "skill":
      return start("bulwark");
    case "burst":
      return spendBurst() && start("aegis");
  }
}

function tick(dt: number): void {
  tickOath(dt);
  tickGuard(dt, RULES);
  tickCall(dt, guarding(), CALL);
  tickJudgement(dt, tech("al_judge") > 0);
  tickHallow(dt);
  const run = hero.run;
  if (run?.def.button === "evade" && run.id !== "slam") {
    carry(run, CHARGE_RULES);
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  return meetDome(blow) ?? meetGuard(blow, RULES) ?? meetCharge(blow) ?? meetRim(blow, RIM) ?? null;
}

function ended(run: MoveRun): void {
  if (run.def.button === "evade" && run.id !== "slam") {
    dropCarried(run);
  }
  if (run.id === "plunge" && hero.ground) {
    plungeLands();
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (run?.id === "judgement") {
    return judgementBlow(spec, run);
  }
  const shaped = shapeShared(spec, run);
  if (!run || !CUTS.has(run.id) || !heroHallowed()) {
    return shaped;
  }
  const [x0, y0, x1, y1] = shaped.box;
  return { ...shaped, box: [x0, y0, x1 + HALLOWED_CUT.reach, y1], power: shaped.power * HALLOWED_CUT.power };
}

/** on hallowed ground the blade of light runs longer */
function began(run: MoveRun): void {
  if (CUTS.has(run.id) && heroHallowed()) {
    book({ book: "beam", ahead: 40, up: 20, size: 44, stretch: 0.18, life: 0.16 });
  }
}

function landed(hit: Landed): void {
  landedShared(hit);
  if (hit.kind === "execute" && hit.spec.weight === "crush" && tech("al_lw_halo") > 1) {
    layPatch(hit.foe.x, hero.y);
  }
}

export const LIGHTWARDEN: HeroKit = {
  moves: MOVES,
  own: (): LightwardenState => ({ ...freshOath(), ...freshGuard(), ...freshAegis(), ...freshHallow(), ...freshCall() }),
  press,
  tick,
  meets,
  began,
  ended,
  shape,
  landed,
  pace: () => guardPace(RULES),
  gauge: () => oathGauge(guarding()),
};
