import { formRamp, strike, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { vfx } from "../../../vfx";
import { layPatch } from "./hallowed";

const WAVE = { from: 30, to: 120, power: 0.9, speed: 260 } as const;

/** Dawn Blade: the third cut sends a wave of light along the floor */
export function dawnWave(): void {
  if (tech("al_lw_dawn") === 0) {
    return;
  }
  const near = hero.x + hero.face * WAVE.from;
  const far = hero.x + hero.face * WAVE.to;
  vfx({
    kind: "book",
    book: "crescent",
    x: near,
    y: hero.y - 18,
    face: hero.face,
    ramp: formRamp(),
    size: 50,
    life: 0.34,
    vx: hero.face * WAVE.speed,
  });
  strike(
    [Math.min(near, far), hero.y - 40, Math.max(near, far), hero.y],
    { power: WAVE.power, push: 60, weight: "light" },
    { kind: "core", move: "dawnWave" },
  );
  if (tech("al_lw_dawn") > 1) {
    layPatch(far, hero.y);
  }
}
