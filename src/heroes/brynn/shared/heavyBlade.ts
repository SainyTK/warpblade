import { buttonHeld, pressLight, type StringSpec, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveDef, MoveRun } from "../../../types/moves";
import { airChops, driveDown } from "./airChop";
import { anvil } from "./anvil";
import {
  type ChargePlan,
  type ChargeState,
  chargeNow,
  charging,
  freshCharge,
  lifting,
  primeCharge,
  tickCharge,
} from "./charge";
import { endLift, isTrue, letGo, liftCharge } from "./chargeRelease";
import { FURY, type FuryState, freshFury, furyFull, furyGauge, giveFury, soakedGold, spendFury } from "./fury";
import { headsman } from "./headsman";
import { hornToss } from "./horns";
import { plungeShock } from "./plunge";
import { CRAWL } from "./stance";
import { strideEvade, stridePace } from "./stride";
import { swingReach } from "./swingReach";
import { tackleCounter, tackleMove } from "./tackle";
import { trueFlash, trueShape, trueWindow } from "./trueBlow";
import { freshWindUp, unwind, type WindUpState, windUp } from "./windUp";

const SOAKED = 0.5;
const TIERS = [0.35, 0.8, 1.3] as const;
const DEEP_TIERS = [...TIERS, 2] as const;
const OVERHOLD = 0.6;
const HOLD_FROM = 0.14;

export interface HeavyBladeSpec {
  swings: readonly [string, string];
  stances: readonly string[];
  releases: readonly string[];
  moves: Readonly<Record<string, MoveDef>>;
  skill: string;
  own?(): object;
  deep?(): boolean;
  released?(run: MoveRun): void;
  shape?(hit: HitSpec, run: MoveRun): HitSpec;
  tick?(run: MoveRun | null): void;
  plunged?(jumps: number): void;
}

export function heavyBladeKit(spec: HeavyBladeSpec): HeroKit {
  const string: StringSpec = {
    lights: spec.swings,
    enders: ["tackle"],
    heavy: "tackle",
    get airLights() {
      return airChops();
    },
    airHeavy: "plunge",
  };
  const plan: ChargePlan = {
    swings: spec.swings,
    holdFrom: HOLD_FROM,
    stances: spec.stances,
    releases: [spec.swings[0], ...spec.releases],
    get tiers() {
      return spec.deep?.() ? DEEP_TIERS : TIERS;
    },
    trueWindow,
    overhold: OVERHOLD,
  };
  const releases: ReadonlySet<string> = new Set(spec.releases);
  const fed = new WeakSet<MoveRun>();

  const released = (run: MoveRun): boolean => releases.has(run.id);

  function pressHeavy(): boolean {
    if (charging(plan)) {
      return liftCharge(plan);
    }
    return hero.ground ? start(tackleMove()) : start("plunge", { n: hero.jumps });
  }

  function roar(): boolean {
    if (spendFury()) {
      start("roar");
      primeCharge(tech("br_roar") > 1 ? 3 : 2);
    }
    return true;
  }

  function press(button: Button): boolean {
    switch (button) {
      case "light":
        return pressLight(string);
      case "heavy":
        return pressHeavy();
      case "evade":
        return strideEvade(plan);
      case "core":
        return roar();
      case "skill":
        return start(spec.skill);
      case "burst":
        return spendBurst() && start("burst");
    }
  }

  function meets(blow: FoeBlow): BlowAnswer {
    if (blow.red) {
      return null;
    }
    if (charging(plan) || lifting()) {
      soakedGold();
      anvil(blow, plan);
      return { kind: "soak", share: SOAKED };
    }
    return tackleCounter();
  }

  function shape(hit: HitSpec, run: MoveRun | null): HitSpec {
    if (!run) {
      return hit;
    }
    if (released(run)) {
      const shaped = isTrue(run.n) ? trueShape(hit) : hit;
      return spec.shape?.(shaped, run) ?? shaped;
    }
    return string.lights.includes(run.id) ? swingReach(hit) : hornToss(driveDown(hit, run), run);
  }

  function landed(hit: Landed): void {
    const run = hero.run;
    if (!run || hit.move !== run.id) {
      return;
    }
    headsman(hit);
    if (released(run)) {
      giveFury(FURY.charged);
    }
    if (fed.has(run)) {
      return;
    }
    fed.add(run);
    if (spec.swings.includes(run.id)) {
      windUp(spec.swings.indexOf(run.id));
    }
    if (released(run) && isTrue(run.n)) {
      giveFury(FURY.trueBlow);
    }
    if (run.def.button === "heavy" && !released(run)) {
      giveFury(FURY.tackle);
    }
  }

  function ended(run: MoveRun, cut: boolean): void {
    if (run.id === "lift") {
      endLift(plan, run, cut);
    }
    if (run.id !== "plunge" || !hero.ground) {
      return;
    }
    plungeShock();
    spec.plunged?.(run.n);
    if (tech("br_plunge") > 1 && buttonHeld("light")) {
      primeCharge(2);
      chargeNow(plan);
    }
  }

  return {
    moves: spec.moves,
    own: () =>
      ({ ...freshCharge(), ...freshFury(), ...freshWindUp(), ...spec.own?.() }) satisfies ChargeState &
        FuryState &
        WindUpState,
    press,
    release(button) {
      if (button === "light") {
        letGo(plan);
      }
    },
    tick(dt) {
      if (tech("br_fury") > 1 && furyFull()) {
        primeCharge(2);
      }
      tickCharge(plan, dt);
      spec.tick?.(hero.run);
    },
    began(run) {
      if (run.id === spec.swings[0]) {
        unwind();
      }
      if (!released(run)) {
        return;
      }
      if (isTrue(run.n)) {
        trueFlash();
      }
      spec.released?.(run);
    },
    ended,
    shape,
    landed,
    meets,
    pace: () => stridePace(plan, CRAWL),
    gauge: furyGauge,
  };
}
