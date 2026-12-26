import { own, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import type { HitSpec, MoveRun } from "../../../../types/moves";

export interface LandingState {
  fallFrom: number;
}

export const freshLanding = (): LandingState => ({ fallFrom: 0 });

const FALL = { full: 84, power: 1.4, reach: 1, hard: 0.6, breaks: 2, launch: -240 } as const;

export function landingBegan(run: MoveRun): void {
  if (run.id === "plunge") {
    own<LandingState>().fallFrom = hero.y;
  }
}

const fallShare = (): number =>
  tech("al_fall") > 0 ? Math.max(0, Math.min(1, (hero.y - own<LandingState>().fallFrom) / FALL.full)) : 0;

export const landingReach = (): number => 1 + FALL.reach * fallShare();

export function landingBlow(spec: Omit<HitSpec, "at" | "box">): Omit<HitSpec, "at" | "box"> {
  const share = fallShare();
  const hard = tech("al_fall") > 1 && share >= FALL.hard;
  return {
    ...spec,
    power: spec.power * (1 + FALL.power * share),
    breaks: (spec.breaks ?? 0) + (hard ? FALL.breaks : 0),
    launch: hard ? FALL.launch : spec.launch,
  };
}
