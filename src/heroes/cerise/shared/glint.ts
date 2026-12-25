import { doAt, formRamp } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveCue } from "../../../types/moves";
import { vfx } from "../../../vfx";

const SIZE = 15;
const LIFE = 0.13;

export function glint(ahead: number, up: number): void {
  const x = hero.x + hero.face * ahead;
  const y = hero.y - up;
  const ramp = formRamp();
  vfx({ kind: "book", book: "cross", x, y, ramp, size: SIZE, life: LIFE, layer: "front", angle: 45 });
  vfx({ kind: "sparks", x, y, ramp, count: 3, face: hero.face, angle: 0, spread: 180, speed: 60, life: 0.14 });
}

export const glintAt = (at: number, ahead: number, up: number): MoveCue => doAt(at, () => glint(ahead, up));
