import { ascended, giveEnergy, own, tech } from "../../../combat";
import { EVADES } from "../../../constants/walk";
import { walks } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { Landed, MoveRun } from "../../../types/moves";
import { headsman } from "../shared/headsman";
import { type BloodState, drink, healShare, roaring } from "./blood";
import { closeJaws } from "./jaws";
import { CHARGE_BLOWS } from "./plan";
import { TACKLE_COST } from "./presses";
import { bloodRoar } from "./rites";

const HEAL = { quick: 0.02, charged: 0.11, rend: 0.15, thirst: 1.5, kill: 0.03, gore: 0.08, feast: 2 } as const;
const REND_REFUND = 20;
const HUNT = { more: 1, longest: 12 } as const;
const DEBT = { seconds: 3, half: 0.5 } as const;
const FEAST_RISE = -300;
const QUICK: ReadonlySet<string> = new Set(["light", "evade"]);
const TACKLES: ReadonlySet<string> = new Set(["tackle", "ram"]);
const RENDS: ReadonlySet<string> = new Set(["rend", "rendFar"]);
const LUNGES: ReadonlySet<string> = new Set(["evade", "evadeFar"]);
const once = new WeakSet<MoveRun>();

const aloft = (foe: Enemy): boolean => !walks(foe) || (foe.air && foe.airTime > 0);

const giveEvade = (): void => {
  hero.evades = Math.min(EVADES.most, hero.evades + 1);
};

function healOf(hit: Landed): number {
  const move = hit.move ?? "";
  const base = RENDS.has(move) ? HEAL.rend : QUICK.has(hit.kind) ? HEAL.quick : HEAL.charged;
  const feast = tech("br_bb_feast") > 0 && aloft(hit.foe) ? HEAL.feast : 1;
  return base * feast * (tech("br_bb_thirst") > 0 ? HEAL.thirst : 1);
}

export function oweBlood(damage: number): void {
  const state = own<BloodState>();
  state.debt += damage;
  state.debtFor = DEBT.seconds;
}

function winBack(): void {
  const state = own<BloodState>();
  const rank = tech("br_bb_debt");
  if (rank > 0 && state.debtFor > 0) {
    drink(state.debt * (rank > 1 ? 1 : DEBT.half));
    state.debt = 0;
    state.debtFor = 0;
  }
}

function firstLanding(run: MoveRun): void {
  if (LUNGES.has(run.id) && tech("br_bb_lunge") > 1) {
    giveEvade();
  }
  if (CHARGE_BLOWS.has(run.id)) {
    winBack();
  }
  if (run.id === "rip" && tech("br_bb_feast") > 1) {
    hero.vy = FEAST_RISE;
    hero.ground = false;
    hero.airBlows = 0;
  }
  if (run.id === "execute" && ascended("br_bb_crown")) {
    bloodRoar();
  }
}

export function feed(hit: Landed): void {
  drink(hit.damage * healOf(hit));
  const run = hero.run;
  if (!run || hit.move !== run.id) {
    return;
  }
  headsman(hit);
  closeJaws(hit, run);
  if (!once.has(run)) {
    once.add(run);
    firstLanding(run);
  }
}

function hunt(): void {
  const rank = tech("br_bb_hunt");
  if (rank === 0 || !roaring()) {
    return;
  }
  const state = own<BloodState>();
  state.roarFor = Math.max(state.roarFor, Math.min(HUNT.longest, state.roarFor + HUNT.more));
  if (rank > 1) {
    giveEvade();
  }
}

const refunded = new WeakSet<MoveRun>();

export function feedOnKill(hit: Landed): void {
  const move = hit.move ?? "";
  hunt();
  if (tech("br_bb_thirst") > 1) {
    healShare(HEAL.kill);
  }
  if (TACKLES.has(move)) {
    healShare(TACKLE_COST + (tech("br_bb_gore") > 1 ? HEAL.gore : 0));
  }
  const run = hero.run;
  if (run && RENDS.has(move) && run.id === move && tech("br_bb_rend") > 1 && !refunded.has(run)) {
    refunded.add(run);
    giveEnergy(REND_REFUND);
  }
}
