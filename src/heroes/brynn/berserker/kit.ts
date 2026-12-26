import { buttonHeld, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { MoveRun } from "../../../types/moves";
import { type ChargeState, chargeNow, freshCharge, primeCharge, tickCharge } from "../shared/charge";
import { endLift, letGo } from "../shared/chargeRelease";
import { BRYNN_SHARED } from "../shared/moves";
import { plungeShock } from "../shared/plunge";
import { stridePace } from "../shared/stride";
import { type BloodState, freshBlood, haste, missing, pace, reddened, roaring, tickBlood } from "./blood";
import { beginBlood, shapeBlood } from "./bloodBlows";
import { openCyclone, turnCyclone } from "./cyclone";
import { feed, feedOnKill, oweBlood } from "./feeding";
import { BLOOD_CRAWL, BLOOD_RELEASES, BLOOD_STANCES, BLOOD_SWINGS, BLOOD_TOOLS } from "./moves";
import { BLOOD_PLAN, freshPlan, type PlanState } from "./plan";
import { pressBlood } from "./presses";
import { bloodTrail } from "./rites";
import { meetBlood } from "./stand";

type BerserkerState = ChargeState & BloodState & PlanState;

const TRAIL_EVERY = 0.08;

function tick(dt: number): void {
  tickBlood(dt);
  tickCharge(BLOOD_PLAN, dt);
  openCyclone();
  if (roaring() && Math.floor(game.clock / TRAIL_EVERY) !== Math.floor((game.clock - dt) / TRAIL_EVERY)) {
    bloodTrail();
  }
}

function ended(run: MoveRun, cut: boolean): void {
  if (run.id === "lift") {
    endLift(BLOOD_PLAN, run, cut);
  }
  turnCyclone(run, cut);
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
  moves: { ...BLOOD_SWINGS, ...BRYNN_SHARED, ...BLOOD_STANCES, ...BLOOD_RELEASES, ...BLOOD_TOOLS },
  own: (): BerserkerState => ({ ...freshCharge(), ...freshBlood(), ...freshPlan() }),
  press: pressBlood,
  release(button) {
    if (button === "light") {
      letGo(BLOOD_PLAN);
    }
  },
  tick,
  began: beginBlood,
  ended,
  shape: shapeBlood,
  landed: feed,
  felled: feedOnKill,
  hurt: oweBlood,
  meets: meetBlood,
  haste,
  pace: () => pace() * stridePace(BLOOD_PLAN, BLOOD_CRAWL),
  gauge: () => ({
    kind: "bar",
    label: "FRENZY",
    value: Math.round(missing() * 100),
    max: 100,
    marks: [50],
    lit: roaring() || reddened(),
  }),
};
