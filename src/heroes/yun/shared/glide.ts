import { own, slam, strike, strikeAround, tech } from "../../../combat";
import { isHeld } from "../../../game/input";
import { hero } from "../../../game/state";
import type { StandingFrame } from "../../../types/kit";
import { swordMight } from "./greatSword";

const CUT_EVERY = 0.3;
const CUT_POWER = 0.35;
const SHOCK = { radius: 40, power: 1.2, push: 120 } as const;

export interface GlideState {
  gliding: boolean;
  glideCut: number;
}

export const freshGlide = (): GlideState => ({ gliding: false, glideCut: 0 });

const floating = (): boolean => !hero.ground && !hero.run && hero.vy >= 0 && isHeld("jump");

export const GLIDE_FALL = 0.22;

export function tickGlide(dt: number, swordsHeld: number): void {
  const state = own<GlideState>();
  state.gliding = floating();
  if (!state.gliding || tech("yu_cloud") === 0) {
    return;
  }
  state.glideCut -= dt;
  if (state.glideCut > 0) {
    return;
  }
  state.glideCut = CUT_EVERY;
  strike(
    [hero.x - 16, hero.y - 10, hero.x + 16, hero.y + 70],
    { power: CUT_POWER * Math.max(1, swordsHeld) * swordMight(), push: 20, weight: "light" },
    { kind: "light", move: "glide" },
  );
}

export function landGlide(): void {
  const state = own<GlideState>();
  if (!state.gliding) {
    return;
  }
  state.gliding = false;
  if (tech("yu_cloud") < 2) {
    return;
  }
  strikeAround(
    hero.x,
    hero.y - 8,
    SHOCK.radius,
    { power: SHOCK.power, breaks: 1, push: SHOCK.push },
    {
      kind: "core",
      move: "cloud",
    },
  );
  slam(hero.x, hero.y, 52);
}

export const glideStance = (): StandingFrame | null => (own<GlideState>().gliding ? { frame: "glide" } : null);
