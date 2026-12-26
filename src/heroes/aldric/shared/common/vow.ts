import { formRamp, own, tech } from "../../../../combat";
import { crystalView, mendCrystalBy } from "../../../../game/adventure";
import { fxRng, hero } from "../../../../game/state";
import type { Landed } from "../../../../types/moves";
import { vfx } from "../../../../vfx";

export interface VowState {
  vowGlowIn: number;
}

export const freshVow = (): VowState => ({ vowGlowIn: 0 });

const VOW = { reach: 130, harder: 1.2, mend: 0.02, glowEvery: 0.4, lift: 30 } as const;

const nearCrystal = (): boolean => {
  const crystal = crystalView();
  return tech("al_vow") > 0 && crystal !== null && Math.abs(crystal.x - hero.x) <= VOW.reach;
};

export const vowShare = (): number => (nearCrystal() ? VOW.harder : 1);

export function vowLanded(hit: Landed): void {
  const crystal = crystalView();
  if (tech("al_vow") < 2 || !crystal || !nearCrystal() || hit.kind !== "execute" || hit.spec.weight !== "crush") {
    return;
  }
  mendCrystalBy(VOW.mend);
  vfx({ kind: "ring", x: crystal.x, y: hero.y - VOW.lift, ramp: formRamp(), radius: 34, life: 0.4, bend: 0.3 });
}

export function tickVow(dt: number): void {
  const state = own<VowState>();
  state.vowGlowIn -= dt;
  if (state.vowGlowIn > 0 || !nearCrystal()) {
    return;
  }
  state.vowGlowIn = VOW.glowEvery;
  vfx({
    kind: "sparks",
    x: hero.x + fxRng.range(-10, 10),
    y: hero.y - 2,
    ramp: formRamp(),
    count: 1,
    angle: 90,
    spread: 14,
    speed: 46,
    gravity: -20,
    life: 0.5,
    length: 4,
    layer: "back",
  });
}
