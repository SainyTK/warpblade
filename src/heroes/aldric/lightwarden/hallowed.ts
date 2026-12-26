import { ascended, formRamp, giveBurst, heal, own, tech } from "../../../combat";
import { GROUND } from "../../../constants/stage";
import { crystalView, mendCrystalBy } from "../../../game/adventure";
import { fxRng, game, hero } from "../../../game/state";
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
  home: Patch | null;
  naveGlowIn: number;
}

export const freshHallow = (): HallowState => ({ patches: [], home: null, naveGlowIn: 0 });

const patches = (): Patch[] => own<HallowState>().patches;

export const patchList = (): readonly Patch[] => patches();

function nave(): Patch | null {
  const [first] = patches();
  const laid = patches().filter((p) => Math.abs(p.y - first.y) < HALLOW.stand);
  if (tech("al_lw_nave") === 0 || laid.length < 2) {
    return null;
  }
  const from = Math.min(...laid.map((p) => p.x - p.half));
  const to = Math.max(...laid.map((p) => p.x + p.half));
  const half = (to - from) / 2;
  return { x: from + half, y: first.y, half, left: 0, glow: 0 };
}

function floors(): Patch[] {
  const { home } = own<HallowState>();
  const joined = nave();
  return [...patches(), ...(home ? [home] : []), ...(joined ? [joined] : [])];
}

const most = (): number => HALLOW.most + (tech("al_lw_sanctum") > 1 ? 1 : 0);

const halfWidth = (scale: number): number => HALLOW.half * scale * (tech("al_lw_sanctum") > 0 ? HALLOW.wide : 1);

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

const patchAt = (x: number): Patch | undefined => floors().find((p) => Math.abs(x - p.x) <= p.half);

export const heroHallowed = (): boolean => {
  const patch = patchAt(hero.x);
  return patch !== undefined && hero.ground && Math.abs(hero.y - patch.y) < HALLOW.stand;
};

export const hallowedFoes = (): Enemy[] => game.enemies.filter((e) => e.hp > 0 && patchAt(e.x) !== undefined);

function glow(patch: Patch): void {
  const ramp = formRamp();
  vfx({
    kind: "line",
    x: patch.x - patch.half,
    y: patch.y - 2,
    toX: patch.x + patch.half,
    toY: patch.y - 2,
    width: 5,
    ramp,
    life: HALLOW.glowEvery + 0.08,
  });
  vfx({
    kind: "sparks",
    x: patch.x + fxRng.range(-patch.half, patch.half),
    y: patch.y - 2,
    ramp,
    count: 2,
    angle: 90,
    spread: 10,
    speed: 34,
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
  const { home } = own<HallowState>();
  const mending = tech("al_lw_home") > 1 && home !== null && Math.abs(hero.x - home.x) <= home.half ? 1 : 0;
  const near = patches().filter((p) => Math.abs(p.x - crystal.x) <= p.half + HALLOW.crystalReach).length + mending;
  if (near > 0) {
    mendCrystalBy(HALLOW.crystalMend * near * dt);
  }
}

function shine(p: Patch, dt: number): void {
  p.glow -= dt;
  if (p.glow <= 0) {
    p.glow = HALLOW.glowEvery;
    glow(p);
  }
}

function lightNave(dt: number): void {
  const state = own<HallowState>();
  state.naveGlowIn -= dt;
  const joined = nave();
  if (state.naveGlowIn <= 0 && joined) {
    state.naveGlowIn = HALLOW.glowEvery;
    glow(joined);
  }
}

function tendHome(dt: number): void {
  const state = own<HallowState>();
  const crystal = crystalView();
  if (tech("al_lw_home") === 0 || !crystal) {
    state.home = null;
    return;
  }
  state.home ??= { x: crystal.x, y: GROUND, half: 0, left: 0, glow: 0 };
  state.home.half = halfWidth(1);
  shine(state.home, dt);
}

function walkLast(): void {
  const last = patches().at(-1);
  if (last && ascended("al_pilgrim") && hero.ground) {
    last.x = hero.x;
    last.y = hero.y;
  }
}

export function tickHallow(dt: number): void {
  const state = own<HallowState>();
  walkLast();
  tendHome(dt);
  lightNave(dt);
  state.patches = state.patches.filter((p) => {
    p.left -= dt;
    shine(p, dt);
    return p.left > 0;
  });
  if (heroHallowed() && hero.state !== "dead") {
    const rate = HALLOW.heal * (tech("al_lw_mercy") > 0 ? 2 : 1);
    heal(rate * dt);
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
