import { disc } from "../../../engine/frame";
import { BONE_RAMP } from "../colors";

const INK = 0x0c0814;
const EDGE = 0.9;
const [, SHADE, BODY, LIT] = BONE_RAMP;

export interface Bead {
  x: number;
  y: number;
  r: number;
}

/** one solid piece of bone out of many beads: the outline of all of them first, then their body and their light */
export function drawBeads(beads: readonly Bead[]): void {
  for (const { x, y, r } of beads) {
    disc(x, y, r + EDGE, INK, 1);
  }
  for (const { x, y, r } of beads) {
    disc(x, y, r, SHADE, 1);
  }
  for (const { x, y, r } of beads) {
    disc(x - r * 0.18, y - r * 0.2, r * 0.8, BODY, 1);
  }
  for (const { x, y, r } of beads) {
    disc(x - r * 0.36, y - r * 0.36, r * 0.42, LIT, 1);
  }
}
