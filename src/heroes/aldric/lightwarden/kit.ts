import { book, evade, pressHeavy, pressLight, type StringSpec, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { type AegisState, freshAegis, meetDome } from "../shared/aegis";
import { type CallState, freshCall, tickCall } from "../shared/call";
import { carry, dropCarried } from "../shared/charge";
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
  type GuardState,
  guarding,
  guardPace,
  meetGuard,
  meetRim,
  raiseGuard,
  tickGuard,
} from "../shared/guard";
import { judgementBlow, tickJudgement } from "../shared/judgement";
import { freshOath, type OathState, oathGauge, tickOath } from "../shared/oath";
import { plungeLands } from "../shared/plunge";
import { landedShared, shapeShared } from "../shared/techniques";
import { freshHallow, type HallowState, heroHallowed, layPatch, tickHallow } from "./hallowed";
import { breakNoon, freshNoon, type NoonState } from "./noon";
import { type BellState, freshBell, landMorningStar, landsLit } from "./ringing";
import { CHARGE_RULES, GUARD_RULES, LIGHTWARDEN_MOVES } from "./rules";
import { freshGlass, type GlassState, tickGlass } from "./stainedGlass";

type LightwardenState = OathState &
  GuardState &
  AegisState &
  HallowState &
  CallState &
  CommonState &
  NoonState &
  BellState &
  GlassState;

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

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(STRING);
    case "heavy":
      return pressHeavy(STRING);
    case "evade":
      return evade(tech("al_charge") > 0 ? "chargeLong" : "charge");
    case "core":
      return raiseGuard(GUARD_RULES);
    case "skill":
      return start("bulwark");
    case "burst":
      return spendBurst() && start("aegis");
  }
}

function tick(dt: number): void {
  commonTick(dt);
  tickGlass();
  tickOath(dt);
  tickGuard(dt, GUARD_RULES);
  tickCall(dt, guarding(), CALL);
  tickJudgement(dt, tech("al_judge") > 0);
  tickHallow(dt);
  const run = hero.run;
  if (run?.def.button === "evade" && run.id !== "slam") {
    carry(run, CHARGE_RULES);
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  const met = meetDome(blow) ?? meetGuard(blow, GUARD_RULES) ?? meetCharge(blow) ?? meetRim(blow, RIM);
  return met === undefined ? standFast(blow) : answered(met);
}

function ended(run: MoveRun): void {
  commonEnded(run);
  if (run.def.button === "evade" && run.id !== "slam") {
    dropCarried(run);
  }
  if (run.id === "plunge" && hero.ground) {
    plungeLands();
    landMorningStar();
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (run?.id === "judgement") {
    return judgementBlow(spec, run);
  }
  const shaped = shapeShared(commonShape(spec, run), run);
  if (!run || !CUTS.has(run.id) || !heroHallowed()) {
    return shaped;
  }
  const [x0, y0, x1, y1] = shaped.box;
  return { ...shaped, box: [x0, y0, x1 + HALLOWED_CUT.reach, y1], power: shaped.power * HALLOWED_CUT.power };
}

function began(run: MoveRun): void {
  commonBegan(run);
  if (CUTS.has(run.id) && heroHallowed()) {
    book({ book: "beam", ahead: 40, up: 20, size: 44, stretch: 0.18, life: 0.16 });
  }
}

function landed(hit: Landed): void {
  landedShared(hit);
  commonLanded(hit);
  landsLit(hit);
  if (hit.kind === "execute" && hit.spec.weight === "crush" && tech("al_lw_halo") > 1) {
    layPatch(hit.foe.x, hero.y);
  }
}

export const LIGHTWARDEN: HeroKit = {
  moves: LIGHTWARDEN_MOVES,
  own: (): LightwardenState => ({
    ...freshOath(),
    ...freshGuard(),
    ...freshAegis(),
    ...freshHallow(),
    ...freshCall(),
    ...freshCommon(),
    ...freshNoon(),
    ...freshBell(),
    ...freshGlass(),
  }),
  press,
  tick,
  meets,
  began,
  ended,
  shape,
  against: vowShare,
  landed,
  hurt: breakNoon,
  pace: () => guardPace(GUARD_RULES),
  gauge: () => oathGauge(guarding()),
};
