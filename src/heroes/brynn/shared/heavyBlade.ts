import { buttonHeld, evade, pressLight, type StringSpec, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveDef, MoveRun } from "../../../types/moves";
import {
  type ChargePlan,
  type ChargeState,
  chargeNow,
  charging,
  endLift,
  freshCharge,
  isTrue,
  letGo,
  liftCharge,
  lifting,
  primeCharge,
  tickCharge,
} from "./charge";
import { FURY, type FuryState, freshFury, furyFull, furyGauge, giveFury, soakedGold, spendFury } from "./fury";
import { BRYNN_SHARED } from "./moves";
import { plungeShock } from "./plunge";
import { swingReach } from "./swingReach";
import { tackleCounter, tackleMove } from "./tackle";
import { trueFlash, trueShape, trueWindow } from "./trueBlow";

const SOAKED = 0.5;
const TIERS = [0.35, 0.8, 1.3] as const;
const OVERHOLD = 0.6;
const HOLD_FROM = 0.14;

/** a class that charges a held J through timed tiers and pays for Roar with Fury */
export interface HeavyBladeSpec {
  swings: readonly [string, string];
  stances: ChargePlan["stances"];
  releases: readonly [string, string, string];
  moves: Readonly<Record<string, MoveDef>>;
  skill: string;
  own?(): object;
  /** every step after the charge */
  tick?(run: MoveRun | null): void;
  /** the plunge met the floor */
  plunged?(): void;
}

export function heavyBladeKit(spec: HeavyBladeSpec): HeroKit {
  const string: StringSpec = {
    lights: spec.swings,
    enders: ["tackle"],
    heavy: "tackle",
    airLights: ["chop"],
    airHeavy: "plunge",
  };
  const plan: ChargePlan = {
    swings: spec.swings,
    holdFrom: HOLD_FROM,
    stances: spec.stances,
    releases: [spec.swings[0], ...spec.releases],
    tiers: TIERS,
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
    return start(hero.ground ? tackleMove() : "plunge");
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
        return evade();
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
      return { kind: "soak", share: SOAKED };
    }
    return tackleCounter();
  }

  function shape(hit: HitSpec, run: MoveRun | null): HitSpec {
    if (!run) {
      return hit;
    }
    if (released(run) && isTrue(run.n)) {
      return trueShape(hit);
    }
    return string.lights.includes(run.id) ? swingReach(hit) : hit;
  }

  function landed(hit: Landed): void {
    const run = hero.run;
    if (!run || hit.move !== run.id) {
      return;
    }
    if (released(run)) {
      giveFury(FURY.charged);
    }
    if (fed.has(run)) {
      return;
    }
    fed.add(run);
    if (released(run) && isTrue(run.n)) {
      giveFury(FURY.trueBlow);
    }
    if (run.def.button === "heavy" && !released(run)) {
      giveFury(FURY.tackle);
    }
  }

  function ended(run: MoveRun, cut: boolean): void {
    if (run.id === "lift") {
      endLift(plan, cut);
    }
    if (run.id !== "plunge" || !hero.ground) {
      return;
    }
    plungeShock();
    spec.plunged?.();
    if (tech("br_plunge") > 1 && buttonHeld("light")) {
      primeCharge(2);
      chargeNow(plan);
    }
  }

  return {
    moves: { ...BRYNN_SHARED, ...spec.moves },
    own: () => ({ ...freshCharge(), ...freshFury(), ...spec.own?.() }) satisfies ChargeState & FuryState,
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
      if (released(run) && isTrue(run.n)) {
        trueFlash();
      }
    },
    ended,
    shape,
    landed,
    meets,
    gauge: furyGauge,
  };
}
