import { formRamp } from "../../../combat";
import { vfx } from "../../../vfx";
import type { Mirage } from "../shared/mirage";

const CHEST = 18;
const CUT_WIDTH = 4;

export type Spot = readonly [x: number, y: number];

export const chestOf = (m: Mirage): Spot => [m.x, m.y - CHEST];

export function slashFrom(m: Mirage, radius: number, from: number, to: number, width: number): void {
  vfx({ kind: "arc", x: m.x, y: m.y - CHEST, face: m.face, ramp: formRamp(), radius, from, to, width, life: 0.2 });
}

export function drawCut(from: Spot, to: Spot, width = CUT_WIDTH): void {
  vfx({ kind: "line", x: from[0], y: from[1], toX: to[0], toY: to[1], width, ramp: formRamp(), life: 0.16 });
}
