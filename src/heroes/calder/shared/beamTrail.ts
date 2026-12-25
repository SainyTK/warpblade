import { addObject } from "../../../combat";
import type { VfxRamp } from "../../../types/stageView";
import { vfx } from "../../../vfx";

const EVERY = 0.025;
const STREAK = 0.12;

export function beamTrail(x: number, y: number, toX: number, width: number, ramp: VfxRamp, seconds: number): void {
  let age = 0;
  let next = 0;
  addObject({
    step(dt) {
      age += dt;
      next -= dt;
      if (next <= 0) {
        next = EVERY;
        const left = Math.max(0, 1 - age / seconds);
        const thick = Math.max(2, width * (0.4 + 0.6 * left));
        vfx({ kind: "line", x, y, toX, toY: y, width: thick, ramp, life: STREAK });
        vfx({ kind: "line", x: toX, y, toX: x, toY: y, width: thick, ramp, life: STREAK });
      }
      return age < seconds;
    },
  });
}
