import { formRamp, giveBurst, own, tech } from "../../../combat";
import { crystalView, mendCrystalBy } from "../../../game/adventure";
import { fxRng, game, hero, progress } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";

const HALLOW = {
  most: 3,
  seconds: 8,
  half: 30,
  wide: 1.5,
  merge: 24,
  heal: 0.015,
  crystalReach: 90,
  crystalMend: 0.004,
  glowEvery: 0.28,
  stand: 26,
  slow: 0.3,
  burst: 2.5,
} as const;

interface Patch {
  x: number;
  y: number;
  half: number;
  left: number;
  glow: number;
}

export interface HallowState {
  patches: Patch[];
}

export const freshHallow = (): HallowState => ({ patches: [] });

const patches = (): Patch[] => own<HallowState>().patches;

const most = (): number => HALLOW.most + (tech("al_lw_sanctum") > 1 ? 1 : 0);

const halfWidth = (scale: number): number => HALLOW.half * scale * (tech("al_lw_sanctum") > 0 ? HALLOW.wide : 1);

/** lay hallowed ground at a spot; ground already there is renewed */
export function layPatch(x: number, y: number, scale = 1): void {
  const state = own<HallowState>();
  const near = state.patches.find((p) => Math.abs(p.x - x) < HALLOW.merge && Math.abs(p.y - y) < HALLOW.stand);
  if (near) {
    near.left = HALLOW.seconds;
    near.half = Math.max(near.half, halfWidth(scale));
    return;
  }
  state.patches = [...state.patches, { x, y, half: halfWidth(scale), left: HALLOW.seconds, glow: 0 }].slice(-most());
  vfx({ kind: "ring", x, y: y - 2, ramp: formRamp(), radius: halfWidth(scale), life: 0.3, bend: 0.2 });
}

const patchAt = (x: number): Patch | undefined => patches().find((p) => Math.abs(x - p.x) <= p.half);

export const heroHallowed = (): boolean => {
  const patch = patchAt(hero.x);
  return patch !== undefined && hero.ground && Math.abs(hero.y - patch.y) < HALLOW.stand;
};

/** foes over hallowed ground, flyers above it too */
export const hallowedFoes = (): Enemy[] => game.enemies.filter((e) => e.hp > 0 && patchAt(e.x) !== undefined);

function glow(patch: Patch): void {
  const ramp = formRamp();
  vfx({
    kind: "line",
    x: patch.x - patch.half,
    y: patch.y - 1,
    toX: patch.x + patch.half,
    toY: patch.y - 1,
    width: 3,
    ramp,
    life: HALLOW.glowEvery + 0.08,
    layer: "back",
  });
  vfx({
    kind: "sparks",
    x: patch.x + fxRng.range(-patch.half, patch.half),
    y: patch.y - 2,
    ramp,
    count: 1,
    angle: 90,
    spread: 10,
    speed: 30,
    gravity: -20,
    life: 0.6,
    length: 3,
    layer: "back",
  });
}

function mendCrystal(dt: number): void {
  const crystal = crystalView();
  if (!crystal) {
    return;
  }
  const near = patches().filter((p) => Math.abs(p.x - crystal.x) <= p.half + HALLOW.crystalReach).length;
  if (near > 0) {
    mendCrystalBy(HALLOW.crystalMend * near * dt);
  }
}

export function tickHallow(dt: number): void {
  const state = own<HallowState>();
  state.patches = state.patches.filter((p) => {
    p.left -= dt;
    p.glow -= dt;
    if (p.glow <= 0) {
      p.glow = HALLOW.glowEvery;
      glow(p);
    }
    return p.left > 0;
  });
  if (heroHallowed() && hero.state !== "dead") {
    const rate = HALLOW.heal * (tech("al_lw_mercy") > 0 ? 2 : 1);
    hero.hp = Math.min(progress.stats.hp, hero.hp + progress.stats.hp * rate * dt);
    if (tech("al_lw_halo") > 0) {
      giveBurst(HALLOW.burst * dt);
    }
  }
  if (tech("al_lw_mercy") > 1) {
    for (const e of hallowedFoes()) {
      e.chill = Math.max(e.chill, HALLOW.slow);
    }
  }
  mendCrystal(dt);
}
