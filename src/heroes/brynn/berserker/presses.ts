import { pressLight, refuseCore, type StringSpec, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { Button } from "../../../types/moves";
import { airChops } from "../shared/airChop";
import { charging } from "../shared/charge";
import { liftCharge } from "../shared/chargeRelease";
import { strideEvade } from "../shared/stride";
import { tackleMove } from "../shared/tackle";
import { payBlood } from "./blood";
import { BLOOD_PLAN, LOW, low, SWINGS } from "./plan";

export const TACKLE_COST = 0.05;
const ROAR_COST = 0.15;

const STRING: StringSpec = {
  lights: SWINGS,
  enders: ["tackle"],
  heavy: "tackle",
  get airLights() {
    return airChops();
  },
  airHeavy: "plunge",
};

function gore(): boolean {
  const free = tech("br_bb_gore") > 0;
  if (!free && !payBlood(TACKLE_COST)) {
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
  if (!free && !payBlood(ROAR_COST)) {
    refuseCore();
    return true;
  }
  return start("howl");
}

export function pressBlood(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(STRING);
    case "heavy":
      return pressHeavy();
    case "evade":
      return strideEvade(BLOOD_PLAN, tech("br_bb_lunge") > 0 ? "evadeFar" : "evade");
    case "core":
      return howl();
    case "skill":
      return start(tech("br_bb_rend") > 0 ? "rendFar" : "rend");
    case "burst":
      return spendBurst() && start("burst");
  }
}
