import { own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HitSpec, MoveRun } from "../../../types/moves";

export interface RisenState {
  /** Lift carried the hero up, so the blows in the air strike all around */
  risen: boolean;
}

const RISE = -250;
const WIDE = { box: [-44, -48, 44, 16], power: 1.4 } as const;

export function riseWithLift(): void {
  if (tech("k_lift") === 0) {
    return;
  }
  hero.vy = RISE;
  hero.ground = false;
  own<RisenState>().risen = tech("k_lift") > 1;
}

export function risenBlow(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run?.id.startsWith("air") || !own<RisenState>().risen) {
    return spec;
  }
  return { ...spec, box: WIDE.box, around: true, power: spec.power * WIDE.power };
}

export function settleRisen(): void {
  own<RisenState>().risen = false;
}
