import { evade, pressHeavy, pressLight, refuseCore, type StringSpec, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { type AegisState, freshAegis, meetDome } from "../shared/aegis";
import { type CallState, freshCall, tickCall } from "../shared/call";
import { type ChargeRules, carry, dropCarried } from "../shared/charge";
import { meetCharge } from "../shared/chargeGuard";
import {
  answered,
  type CommonState,
  commonBegan,
  commonEnded,
  commonLanded,
  commonShape,
  commonTick,
  freshCommon,
  standFast,
  vowShare,
} from "../shared/common";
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
import { freshOath, gainOath, type OathState, oathGauge, tickOath } from "../shared/oath";
import { plungeLands } from "../shared/plunge";
import { rebuke } from "../shared/rebuke";
import { landedShared, shapeShared } from "../shared/techniques";
import { SHIELD_KNIGHT_MOVES } from "./moves";
import { shieldOut } from "./shieldThrow";

type ShieldKnightState = OathState & GuardState & AegisState & CallState & CommonState;

const CALL = { reach: 110, around: false } as const;

const ARMED: StringSpec = {
  lights: ["cut1", "cut2", "cut3"],
  enders: ["bash"],
  heavy: "bash",
  airLights: ["air1", "air2"],
  airHeavy: "plunge",
};

const BARE: StringSpec = {
  lights: ["bare1", "bare2"],
  enders: ["punch"],
  heavy: "punch",
  airLights: ["air1", "air2"],
  airHeavy: "plunge",
};

const RIM: ReadonlySet<string> = new Set(["cut1", "cut2"]);
const SLAM_OATH = 8;
const THROW_OATH = 6;

const RULES: GuardRules = {
  perfect: 0.18,
  turn: 0.3,
  red: "break",
  pace: 0.4,
  armed: () => !shieldOut(),
  stopped: (_, perfect) => {
    if (perfect) {
      rebuke();
    }
  },
};

const CHARGE_RULES: ChargeRules = {
  slammed(_, foes) {
    if (tech("al_charge") > 1) {
      gainOath(SLAM_OATH * foes.length);
    }
  },
};

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(shieldOut() ? BARE : ARMED);
    case "heavy":
      return pressHeavy(shieldOut() ? BARE : ARMED);
    case "evade":
      return evade(tech("al_charge") > 0 ? "chargeLong" : "charge");
    case "core":
      return raiseGuard(RULES);
    case "skill":
      if (shieldOut()) {
        refuseCore();
        return true;
      }
      return start("throw");
    case "burst":
      return spendBurst() && start("aegis");
  }
}

function tick(dt: number): void {
  commonTick(dt);
  tickOath(dt);
  tickGuard(dt, RULES);
  tickCall(dt, guarding(), CALL);
  tickJudgement(dt, tech("al_judge") > 0);
  const run = hero.run;
  if (run?.def.button === "evade" && run.id !== "slam") {
    carry(run, CHARGE_RULES);
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  const met = meetDome(blow) ?? meetGuard(blow, RULES) ?? meetCharge(blow) ?? meetRim(blow, RIM);
  return met === undefined ? standFast(blow) : answered(met);
}

function ended(run: MoveRun): void {
  commonEnded(run);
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
  return shapeShared(commonShape(spec, run), run);
}

function landed(hit: Landed): void {
  landedShared(hit);
  commonLanded(hit);
  if (hit.move === "shieldThrow" && tech("al_throw") > 1) {
    gainOath(THROW_OATH);
  }
}

export const SHIELD_KNIGHT: HeroKit = {
  moves: SHIELD_KNIGHT_MOVES,
  own: (): ShieldKnightState => ({
    ...freshOath(),
    ...freshGuard(),
    ...freshAegis(),
    ...freshCall(),
    ...freshCommon(),
  }),
  press,
  tick,
  meets,
  began: commonBegan,
  ended,
  shape,
  against: vowShare,
  landed,
  guise: () => (shieldOut() ? "bare" : ""),
  pace: () => guardPace(RULES),
  gauge: () => oathGauge(guarding()),
};
