import { spendBurst, start } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveDef, MoveRun } from "../../../types/moves";
import { momentumBlow, PLAIN_TAG, WORLD_TAG } from "./blows";
import { endWheel, freshWheel, perfectWheel, pressCartwheel, tickWheel } from "./cartwheel";
import { flyFarther, flyInto } from "./crash";
import {
  freshMomentum,
  loseMomentumOnHurt,
  momentumGauge,
  momentumHaste,
  momentumPace,
  restFromSpins,
  tickMomentum,
} from "./momentum";
import { spinFlourish } from "./spinLook";
import { bounceOff, freshSpins, pressSpin, type SpinHooks, settleSpins, skyBlow } from "./spins";
import { carryVault, freshVault } from "./vault";
import { windVeil } from "./veil";
import { endWhirl, freshWhirl, pressKick, tickWhirl, whirlBlow } from "./whirl";

export interface DervishClass extends SpinHooks {
  moves: Readonly<Record<string, MoveDef>>;
  skill: string;
  own?(): object;
  core(): boolean;
  evade?(): boolean;
  steady?(): boolean;
  whirlDrain?(): number;
  tick?(dt: number): void;
  began?(run: MoveRun): void;
  ended?(run: MoveRun): void;
  landed?(hit: Landed): void;
  meets?(blow: FoeBlow): BlowAnswer;
  perfect?(blow: FoeBlow): void;
  lit(): boolean;
  hidden?(): boolean;
  alpha?(): number;
}

export function dervishKit(c: DervishClass): HeroKit {
  function press(button: Button): boolean {
    switch (button) {
      case "light":
        return pressSpin(c);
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
    own: () => ({
      ...freshMomentum(),
      ...freshSpins(),
      ...freshWhirl(),
      ...freshWheel(),
      ...freshVault(),
      ...c.own?.(),
    }),
    press,
    tick(dt) {
      tickMomentum(dt, c.steady?.() ?? false);
      tickWhirl(dt, c.whirlDrain?.() ?? 1);
      tickWheel(dt);
      carryVault(hero.run);
      c.tick?.(dt);
    },
    began(run) {
      if (run.def.button !== "light" || run.id === "bounce") {
        restFromSpins();
      }
      spinFlourish(run);
      c.began?.(run);
    },
    ended(run) {
      endWhirl(run);
      endWheel(run);
      c.ended?.(run);
    },
    shape(spec: HitSpec, run: MoveRun | null) {
      if (spec.tag === PLAIN_TAG) {
        return spec;
      }
      const grown = momentumBlow(spec, run);
      if (!run) {
        return grown;
      }
      const whirled = whirlBlow(grown, run);
      return spec.tag === WORLD_TAG ? whirled : skyBlow(flyFarther(whirled, run.id));
    },
    landed(hit) {
      bounceOff(hit, c);
      flyInto(hit);
      c.landed?.(hit);
    },
    hurt: loseMomentumOnHurt,
    meets: (blow) => windVeil(blow) ?? c.meets?.(blow) ?? null,
    perfect(blow) {
      perfectWheel();
      c.perfect?.(blow);
    },
    landedOnFloor: settleSpins,
    pace: momentumPace,
    haste: momentumHaste,
    hidden: c.hidden,
    alpha: c.alpha,
    gauge: () => momentumGauge(c.lit()),
  };
}
