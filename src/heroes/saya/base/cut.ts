import { formRamp, slash } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import type { DrawGrade } from "../shared/drawMoves";

const CHEST = 18;

/** a moonlit line: one hard white stroke the length of the cut, the sweep of the blade at its root */
export function moonCut(grade: DrawGrade, reach: number): void {
  const ramp = formRamp();
  const perfect = grade === "perfect";
  const y = hero.y - CHEST;
  const x0 = hero.x + hero.face * 6;
  const x1 = hero.x + hero.face * reach;
  vfx({ kind: "line", x: x0, y, toX: x1, toY: y, width: perfect ? 6 : 3, ramp, life: perfect ? 0.22 : 0.14 });
  slash({ radius: perfect ? 34 : 26, from: 70, to: -25, width: perfect ? 12 : 9, squash: 0.4, life: 0.14 });
  if (!perfect) {
    sfx.swing(grade === "tired" ? 0.8 : 1.2);
    return;
  }
  vfx({ kind: "line", x: x0, y: y - 1, toX: x1, toY: y - 1, width: 2, ramp, life: 0.4, delay: 0.05 });
  vfx({ kind: "sparks", x: x1, y, ramp, count: 8, face: hero.face, angle: 0, spread: 30, speed: 220, life: 0.2 });
  sfx.swingHeavy(1.35);
  sfx.chime(9);
}

/** a wound opens along a thin crescent */
export function moonBurst(x: number, y: number, count: number): void {
  const ramp = formRamp();
  vfx({ kind: "book", book: "crescentThin", x, y, ramp, size: 34 + count * 6, life: 0.2, angle: -30, face: hero.face });
  vfx({ kind: "line", x: x - 14, y: y + 9, toX: x + 14, toY: y - 9, width: 5, ramp, life: 0.16 });
  sfx.hit(true, 1.2);
}

export function sheatheClick(): void {
  sfx.block();
  sfx.chime(0);
}

const RING_CHEST = 18;

export function moonRing(): void {
  vfx({ kind: "ring", x: hero.x, y: hero.y - RING_CHEST, ramp: formRamp(), radius: 70, life: 0.3, bend: 0.5 });
}
