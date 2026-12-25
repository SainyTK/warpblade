import { refuseCore, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { Button, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { momentumBlow } from "../shared/blows";
import { endWheel, freshWheel, perfectWheel, pressCartwheel, tickWheel, type WheelState } from "../shared/cartwheel";
import { leaveMirage, lures } from "../shared/mirage";
import {
  freshMomentum,
  loseMomentumOnHurt,
  type MomentumState,
  momentumGauge,
  momentumHaste,
  momentumPace,
  tickMomentum,
} from "../shared/momentum";
import { spinFlourish } from "../shared/spinLook";
import { bounceOff, freshSpins, pressSpin, type SpinState, settleSpins } from "../shared/spins";
import { carryVault, startVault } from "../shared/vault";
import { endWhirl, freshWhirl, pressKick, tickWhirl, type WhirlState, whirlBlow } from "../shared/whirl";
import { DERVISH_CORE, DERVISH_HEAVIES, DERVISH_SPINS } from "./moves";

interface DervishState extends MomentumState, SpinState, WhirlState, WheelState {}

const MIRAGE_SECONDS = 2.5;

const mirageSeconds = (): number => MIRAGE_SECONDS * (tech("za_mirage") > 0 ? 2 : 1);

function pressCore(): boolean {
  if (lures().length > 0) {
    refuseCore();
    return true;
  }
  const from = startVault();
  if (!from) {
    return false;
  }
  leaveMirage(from.x, from.y, from.face, mirageSeconds(), { lure: true });
  return true;
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressSpin();
    case "heavy":
      return pressKick();
    case "evade":
      return pressCartwheel();
    case "core":
      return pressCore();
    case "skill":
      return start("moon");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function tick(dt: number): void {
  tickMomentum(dt, false);
  tickWhirl(dt);
  tickWheel(dt);
  carryVault(hero.run);
}

function ended(run: MoveRun): void {
  endWhirl(run);
  endWheel(run);
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  const grown = momentumBlow(spec, run);
  return run ? whirlBlow(grown, run) : grown;
}

function landed(hit: Landed): void {
  bounceOff(hit);
}

export const DERVISH: HeroKit = {
  moves: { ...DERVISH_SPINS, ...DERVISH_HEAVIES, ...DERVISH_CORE },
  own: (): DervishState => ({ ...freshMomentum(), ...freshSpins(), ...freshWhirl(), ...freshWheel() }),
  press,
  tick,
  began: spinFlourish,
  ended,
  shape,
  landed,
  hurt: loseMomentumOnHurt,
  perfect: perfectWheel,
  landedOnFloor: settleSpins,
  pace: momentumPace,
  haste: momentumHaste,
  gauge: () => momentumGauge(lures().length > 0),
};
