import { ascended, formRamp, giveBurst, own } from "../../../combat";
import { hero, progress } from "../../../game/state";
import { vfx } from "../../../vfx";

const CHEST = 18;
const HASTE = { low: 0.45, roar: 0.12 } as const;
const PACE_LOW = 0.5;
const LEAST_HP = 1;
const GLUTTON_SHARE = 0.5;

export interface BloodState {
  /** seconds of Blood Roar left */
  roarFor: number;
  /** seconds of Red World left */
  redFor: number;
  /** seconds until Undying can save her again */
  undyingIn: number;
}

export const freshBlood = (): BloodState => ({ roarFor: 0, redFor: 0, undyingIn: 0 });

export const hpShare = (): number => hero.hp / progress.stats.hp;

/** how much of her HP is gone, 0 to 1 */
export const missing = (): number => Math.max(0, 1 - hpShare());

export const roaring = (): boolean => own<BloodState>().roarFor > 0;

export const reddened = (): boolean => own<BloodState>().redFor > 0;

export const haste = (): number => 1 + HASTE.low * missing() + (roaring() ? HASTE.roar : 0);

export const pace = (): number => 1 + PACE_LOW * missing();

function bleed(amount: number): void {
  vfx({
    kind: "sparks",
    x: hero.x,
    y: hero.y - CHEST,
    ramp: formRamp(),
    count: 3 + Math.round(amount / 2),
    spread: 360,
    speed: 110,
    gravity: 400,
    life: 0.3,
  });
}

/** pay a share of her full HP; false when it would leave her with nothing */
export function payBlood(share: number): boolean {
  const cost = progress.stats.hp * share;
  if (hero.hp - cost < LEAST_HP) {
    return false;
  }
  hero.hp -= cost;
  bleed(cost);
  return true;
}

/** heal; past full HP, Glutton turns the rest into Burst */
export function drink(amount: number): void {
  const room = progress.stats.hp - hero.hp;
  hero.hp = Math.min(progress.stats.hp, hero.hp + amount);
  if (ascended("br_bb_glutton") && amount > room) {
    giveBurst((amount - room) * GLUTTON_SHARE);
  }
}

export const healShare = (share: number): void => drink(progress.stats.hp * share);

export function tickBlood(dt: number): void {
  const state = own<BloodState>();
  state.roarFor = Math.max(0, state.roarFor - dt);
  state.redFor = Math.max(0, state.redFor - dt);
  state.undyingIn = Math.max(0, state.undyingIn - dt);
}
