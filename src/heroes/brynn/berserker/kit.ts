import {
  ascended,
  buttonHeld,
  evade,
  giveEnergy,
  own,
  pressLight,
  refuseCore,
  type StringSpec,
  spendBurst,
  start,
  tech,
} from "../../../combat";
import { EVADES } from "../../../constants/walk";
import { game, hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import {
  type ChargePlan,
  type ChargeState,
  chargeNow,
  charging,
  endLift,
  freshCharge,
  letGo,
  liftCharge,
  lifting,
  primeCharge,
  tickCharge,
} from "../shared/charge";
import { BRYNN_SHARED } from "../shared/moves";
import { plungeShock } from "../shared/plunge";
import { swingReach } from "../shared/swingReach";
import { tackleMove } from "../shared/tackle";
import {
  type BloodState,
  drink,
  freshBlood,
  haste,
  healShare,
  hpShare,
  missing,
  pace,
  payBlood,
  reddened,
  roaring,
  tickBlood,
} from "./blood";
import { BLOOD_RELEASES, BLOOD_STANCES, BLOOD_SWINGS, BLOOD_TOOLS } from "./moves";
import { bloodRoar, bloodTrail } from "./rites";

type BerserkerState = ChargeState & BloodState;

const STRING: StringSpec = {
  lights: ["gash1", "gash2"],
  enders: ["tackle"],
  heavy: "tackle",
  airLights: ["chop"],
  airHeavy: "plunge",
};

const COST = { tier: 0.04, tackle: 0.05, roar: 0.15 } as const;
const HEAL = { quick: 0.04, charged: 0.24, rend: 0.3, thirst: 1.5, kill: 0.03, gore: 0.08 } as const;
const SOAK = { gold: 0.5, red: 1 } as const;
const ROAR_POWER = 1.3;
const UNDYING = { every: 45, roar: 5 } as const;
const LOW = { half: 0.5, quarter: 0.25 } as const;
const TRAIL_EVERY = 0.08;
const REND_REFUND = 20;
const QUICK: ReadonlySet<string> = new Set(["light", "evade"]);
const TACKLES: ReadonlySet<string> = new Set(["tackle", "ram"]);
const RENDS: ReadonlySet<string> = new Set(["rend", "rendFar"]);
const LUNGES: ReadonlySet<string> = new Set(["evade", "evadeFar"]);
const once = new WeakSet<MoveRun>();

const low = (share: number): boolean => hpShare() < share;

const BLOOD_PLAN: ChargePlan = {
  swings: STRING.lights,
  holdFrom: 0.17,
  stances: ["crouch0", "crouch1", "crouch2", "crouch3"],
  get releases() {
    const whirl = tech("br_bb_edge") > 1 && low(LOW.half) ? "whirlLong" : "whirl";
    return ["gash1", "rip", "maul", whirl] as const;
  },
  tiers: [0.17, 0.27, 0.37],
  trueWindow: () => 0,
  overhold: null,
  pay(tier) {
    const free = tier === 3 && tech("br_bb_edge") > 0 && low(LOW.half);
    return free || payBlood(COST.tier);
  },
};

function gore(): boolean {
  const free = tech("br_bb_gore") > 0;
  if (!free && !payBlood(COST.tackle)) {
    refuseCore();
    return true;
  }
  return start(tackleMove());
}

function pressHeavy(): boolean {
  if (charging(BLOOD_PLAN)) {
    return liftCharge(BLOOD_PLAN);
  }
  return hero.ground ? gore() : start("plunge");
}

function howl(): boolean {
  const free = tech("br_bb_last") > 1 && low(LOW.quarter);
  if (!free && !payBlood(COST.roar)) {
    refuseCore();
    return true;
  }
  return start("howl");
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(STRING);
    case "heavy":
      return pressHeavy();
    case "evade":
      return evade(tech("br_bb_lunge") > 0 ? "evadeFar" : "evade");
    case "core":
      return howl();
    case "skill":
      return start(tech("br_bb_rend") > 0 ? "rendFar" : "rend");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function tick(dt: number): void {
  tickBlood(dt);
  tickCharge(BLOOD_PLAN, dt);
  if (roaring() && Math.floor(game.clock / TRAIL_EVERY) !== Math.floor((game.clock - dt) / TRAIL_EVERY)) {
    bloodTrail();
  }
}

/** a blow that would fell her: Red World holds her at 1 HP, and Undying saves her once in a while */
function lastStand(blow: FoeBlow, share: number): BlowAnswer | undefined {
  if (blow.damage * share < hero.hp) {
    return undefined;
  }
  const state = own<BerserkerState>();
  if (reddened()) {
    return hero.hp > 2 ? { kind: "soak", share: (hero.hp - 1.5) / blow.damage } : { kind: "stop" };
  }
  if (ascended("br_bb_undying") && state.undyingIn <= 0) {
    state.undyingIn = UNDYING.every;
    hero.hp = 1;
    bloodRoar();
    return { kind: "stop" };
  }
  return undefined;
}

function meets(blow: FoeBlow): BlowAnswer {
  const soaked = roaring() || ((charging(BLOOD_PLAN) || lifting()) && !blow.red);
  const share = soaked ? (blow.red ? SOAK.red : SOAK.gold) : 1;
  const saved = lastStand(blow, share);
  if (saved !== undefined) {
    return saved;
  }
  return soaked ? { kind: "soak", share } : null;
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  const shaped = run && STRING.lights.includes(run.id) ? swingReach(spec) : spec;
  return roaring() ? { ...shaped, power: shaped.power * ROAR_POWER } : shaped;
}

function healOf(hit: Landed): number {
  const move = hit.move ?? "";
  const base = RENDS.has(move) ? HEAL.rend : QUICK.has(hit.kind) ? HEAL.quick : HEAL.charged;
  return base * (tech("br_bb_thirst") > 0 ? HEAL.thirst : 1);
}

function landed(hit: Landed): void {
  drink(hit.damage * healOf(hit));
  const run = hero.run;
  if (!run || hit.move !== run.id || once.has(run)) {
    return;
  }
  if (LUNGES.has(run.id) && tech("br_bb_lunge") > 1) {
    once.add(run);
    hero.evades = Math.min(EVADES.most, hero.evades + 1);
  }
}

function felled(hit: Landed): void {
  const move = hit.move ?? "";
  if (tech("br_bb_thirst") > 1) {
    healShare(HEAL.kill);
  }
  if (TACKLES.has(move)) {
    healShare(COST.tackle + (tech("br_bb_gore") > 1 ? HEAL.gore : 0));
  }
  const run = hero.run;
  if (run && RENDS.has(move) && run.id === move && tech("br_bb_rend") > 1 && !once.has(run)) {
    once.add(run);
    giveEnergy(REND_REFUND);
  }
}

function ended(run: MoveRun, cut: boolean): void {
  if (run.id === "lift") {
    endLift(BLOOD_PLAN, cut);
  }
  if (run.id !== "plunge" || !hero.ground) {
    return;
  }
  plungeShock();
  if (tech("br_plunge") > 1 && buttonHeld("light")) {
    primeCharge(2);
    chargeNow(BLOOD_PLAN);
  }
}

export const BLOOD_BERSERKER: HeroKit = {
  moves: { ...BRYNN_SHARED, ...BLOOD_SWINGS, ...BLOOD_STANCES, ...BLOOD_RELEASES, ...BLOOD_TOOLS },
  own: (): BerserkerState => ({ ...freshCharge(), ...freshBlood() }),
  press,
  release(button) {
    if (button === "light") {
      letGo(BLOOD_PLAN);
    }
  },
  tick,
  ended,
  shape,
  landed,
  felled,
  meets,
  haste,
  pace,
  gauge: () => ({
    kind: "bar",
    label: "FRENZY",
    value: Math.round(missing() * 100),
    max: 100,
    marks: [50],
    lit: roaring() || reddened(),
  }),
};
