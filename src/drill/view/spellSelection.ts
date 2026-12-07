import { W } from "../../constants/stage";
import { glow, place, polygon } from "../../engine/frame";
import type { DrillSpellLook, Fighter } from "../../types/drill";
import type { Vec } from "../../types/rig";
import { scale } from "../../utils/color";
import { clamp, ease } from "../../utils/math";
import { SPELL_SELECTION_CUE } from "../constants";

const EMBLEMS: Readonly<Record<DrillSpellLook, readonly Vec[]>> = {
  flame: [
    [0, -6],
    [2.5, -2.5],
    [3.5, 1],
    [2.5, 3.5],
    [0, 4.5],
    [-2.5, 3.5],
    [-3.5, 1],
    [-2, -1.5],
    [-1, 0],
    [-0.5, -3],
  ],
  shard: [
    [0, -6],
    [3.5, -0.5],
    [0, 5],
    [-3.5, -0.5],
  ],
  spark: [
    [1.5, -6],
    [-3, 0.5],
    [-0.5, 0.5],
    [-2, 6],
    [3.5, -1.5],
    [1, -1.5],
    [3, -6],
  ],
};
const OUTLINE = 1.45;
const CORE = 0.45;
const OUTLINE_SHADE = 0.22;
const POP_TIME = 0.14;

const scaled = (shape: readonly Vec[], k: number, x: number, y: number): Vec[] =>
  shape.map(([sx, sy]) => [x + sx * k, y + sy * k]);

export function drawSpellSelection({ x, y, spellBook }: Fighter, cameraX: number): void {
  const { selectionCue, selected } = spellBook;
  if (selectionCue <= 0) {
    return;
  }
  const { color, core, look } = selected;
  const alpha = clamp(selectionCue / (SPELL_SELECTION_CUE * 0.35));
  const age = SPELL_SELECTION_CUE - selectionCue;
  const pop = 0.6 + 0.4 * ease.outBack(clamp(age / POP_TIME));
  const cx = clamp(x, cameraX + 8, cameraX + W - 8);
  const cy = Math.max(9, y - 49) - 2 * ease.outQuad(clamp(age / POP_TIME));
  const shape = EMBLEMS[look];
  place();
  glow(cx, cy, 9, color, alpha * 0.4);
  polygon(scaled(shape, pop * OUTLINE, cx, cy), scale(color, OUTLINE_SHADE), alpha);
  polygon(scaled(shape, pop, cx, cy), color, alpha);
  polygon(scaled(shape, pop * CORE, cx, cy + 0.5), core, alpha);
}
