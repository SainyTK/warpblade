import { formRamp, own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HitSpec } from "../../../types/moves";
import { RAMPS, vfx } from "../../../vfx";
import { chestY } from "./aim";

const SMOKE = { seconds: 2, power: 2, drawEvery: 0.16, size: 44 } as const;
const FAINT = 0.45;

export interface SmokeState {
  smokeFor: number;
  smokeIn: number;
}

export const freshSmoke = (): SmokeState => ({ smokeFor: 0, smokeIn: 0 });

export const smoked = (): boolean => own<SmokeState>().smokeFor > 0;

export const smokeAlpha = (): number => (smoked() ? FAINT : 1);

function cloud(size: number): void {
  vfx({ kind: "book", book: "smoke", x: hero.x, y: chestY() + 4, ramp: RAMPS.smoke, size, life: 0.4, alpha: 0.7 });
}

export function blowSmoke(): void {
  if (tech("ca_smoke") === 0) {
    return;
  }
  own<SmokeState>().smokeFor = SMOKE.seconds;
  cloud(SMOKE.size * 1.6);
}

export function tickSmoke(dt: number): void {
  const state = own<SmokeState>();
  state.smokeFor = Math.max(0, state.smokeFor - dt);
  state.smokeIn -= dt;
  if (state.smokeFor > 0 && state.smokeIn <= 0) {
    state.smokeIn = SMOKE.drawEvery;
    cloud(SMOKE.size);
  }
}

export const smokeBlow = (hit: HitSpec): HitSpec =>
  smoked() && tech("ca_smoke") > 1 ? { ...hit, power: hit.power * SMOKE.power } : hit;

export function leaveSmoke(): void {
  if (!smoked()) {
    return;
  }
  own<SmokeState>().smokeFor = 0;
  vfx({ kind: "ring", x: hero.x, y: chestY(), ramp: formRamp(), radius: 34, life: 0.2, bend: 0.4 });
}
