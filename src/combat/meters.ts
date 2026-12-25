import { BURST, ENERGY } from "../constants/duel";
import { hero, progress } from "../game/state";
import type { DenyReason } from "../types/hero";
import type { BlowKind } from "../types/moves";
import { clamp } from "../utils/math";

const DENY_SECONDS = 0.3;

export function giveEnergy(amount: number): void {
  hero.energy = clamp(hero.energy + amount, 0, progress.stats.energy);
}

export function giveBurst(amount: number): void {
  hero.burst = clamp(hero.burst + amount, 0, BURST.full);
}

export function heal(share: number): void {
  hero.hp = Math.min(progress.stats.hp, hero.hp + progress.stats.hp * share);
}

export const burstReady = (): boolean => hero.burst >= BURST.full;

export function spendBurst(): boolean {
  if (!burstReady()) {
    deny("burst");
    return false;
  }
  hero.burst = 0;
  return true;
}

export function deny(reason: DenyReason): void {
  hero.denied = { ...hero.denied, [reason]: DENY_SECONDS };
}

export function meterHit(kind: BlowKind, first: boolean): void {
  const share = first ? 1 : ENERGY.crowdShare;
  giveEnergy(ENERGY.perHit[kind] * share);
  giveBurst(BURST.perHit[kind] * share);
}

export function tickMeters(dt: number): void {
  giveEnergy(ENERGY.perSecond * dt);
  const { energy, burst, core } = hero.denied;
  if (energy + burst + core > 0) {
    hero.denied = {
      energy: Math.max(0, energy - dt),
      burst: Math.max(0, burst - dt),
      core: Math.max(0, core - dt),
    };
  }
}
