import { spendBurst, start } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { Button, HitSpec, Landed, MoveDef, MoveRun } from "../../../types/moves";
import { momentumBlow } from "./blows";
import { endWheel, freshWheel, perfectWheel, pressCartwheel, tickWheel } from "./cartwheel";
import {
  freshMomentum,
  loseMomentumOnHurt,
  momentumGauge,
  momentumHaste,
  momentumPace,
  tickMomentum,
} from "./momentum";
import { spinFlourish } from "./spinLook";
import { bounceOff, freshSpins, pressSpin, type SpinTurned, settleSpins } from "./spins";
import { carryVault } from "./vault";
import { endWhirl, freshWhirl, pressKick, tickWhirl, whirlBlow } from "./whirl";

export interface DervishClass {
  moves: Readonly<Record<string, MoveDef>>;
  skill: string;
  own?(): object;
  core(): boolean;
  evade?(): boolean;
  turned?: SpinTurned;
  steady?(): boolean;
  whirlDrain?(): number;
  tick?(dt: number): void;
  began?(run: MoveRun): void;
  ended?(run: MoveRun): void;
  landed?(hit: Landed): void;
  lit(): boolean;
  hidden?(): boolean;
  alpha?(): number;
}

export function dervishKit(c: DervishClass): HeroKit {
  function press(button: Button): boolean {
    switch (button) {
      case "light":
        return pressSpin(c.turned);
      case "heavy":
        return pressKick();
      case "evade":
        return c.evade ? c.evade() : pressCartwheel();
      case "core":
        return c.core();
      case "skill":
        return start(c.skill);
      case "burst":
        return spendBurst() && start("burst");
    }
  }
  return {
    moves: c.moves,
    own: () => ({ ...freshMomentum(), ...freshSpins(), ...freshWhirl(), ...freshWheel(), ...c.own?.() }),
    press,
    tick(dt) {
      tickMomentum(dt, c.steady?.() ?? false);
      tickWhirl(dt, c.whirlDrain?.() ?? 1);
      tickWheel(dt);
      carryVault(hero.run);
      c.tick?.(dt);
    },
    began(run) {
      spinFlourish(run);
      c.began?.(run);
    },
    ended(run) {
      endWhirl(run);
      endWheel(run);
      c.ended?.(run);
    },
    shape(spec: HitSpec, run: MoveRun | null) {
      const grown = momentumBlow(spec, run);
      return run ? whirlBlow(grown, run) : grown;
    },
    landed(hit) {
      bounceOff(hit);
      c.landed?.(hit);
    },
    hurt: loseMomentumOnHurt,
    perfect: perfectWheel,
    landedOnFloor: settleSpins,
    pace: momentumPace,
    haste: momentumHaste,
    hidden: c.hidden,
    alpha: c.alpha,
    gauge: () => momentumGauge(c.lit()),
  };
}
