import { px } from "../../../../engine/frame";
import { enemyBox, enemyCenter } from "../../../../game/enemies/enemy";
import type { Enemy } from "../../../../types/enemy";
import type { Vec } from "../../../../types/rig";
import { THORN_LOOK } from "../../constants/warden";
import { BRIAR, THORN_OUTLINE } from "../../look/warden/colors";

/** where each of `count` thorns sits in a foe: in a row along the top of its body, centred over it */
export function thornSpots(e: Enemy, count: number): Vec[] {
  const [cx] = enemyCenter(e);
  const base = enemyBox(e)[1] + THORN_LOOK.sink;
  const step = THORN_LOOK.w + THORN_LOOK.gap;
  return Array.from(
    { length: count },
    (_, i): Vec => [Math.round(cx + (i - (count - 1) / 2) * step), Math.round(base)],
  );
}

function thornColor(row: number, col: number): number {
  const { h, tip } = THORN_LOOK;
  if (row >= h - tip) {
    return row === h - 1 && col === 0 ? BRIAR.glint : BRIAR.tip;
  }
  return col === 0 ? BRIAR.light : BRIAR.stem;
}

/**
 * One thorn stuck in a foe, its base at (x, y): a green stem two pixels wide that leans its top toward `side`, a rose
 * tip two rows deep with a pale glint, and a dark rim round it
 */
export function drawThorn(x: number, y: number, side: number): void {
  const { w, h, lean } = THORN_LOOK;
  const cells: [number, number, number][] = [];
  for (let row = 0; row < h; row++) {
    const shift = Math.round((row / (h - 1)) * lean) * side;
    for (let col = 0; col < w; col++) {
      cells.push([x + col + shift, y - row, thornColor(row, col)]);
    }
  }
  const taken = new Set(cells.map(([cx, cy]) => `${cx},${cy}`));
  for (const [cx, cy] of cells) {
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      if (!taken.has(`${cx + dx},${cy + dy}`)) {
        px(cx + dx, cy + dy, THORN_OUTLINE);
      }
    }
  }
  for (const [cx, cy, c] of cells) {
    px(cx, cy, c);
  }
}
