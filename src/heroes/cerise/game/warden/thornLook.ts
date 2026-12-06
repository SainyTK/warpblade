import { px } from "../../../../engine/frame";
import { enemyCenter } from "../../../../game/enemies/enemy";
import type { Enemy } from "../../../../types/enemy";
import type { Vec } from "../../../../types/rig";
import { THORN_LOOK } from "../../constants/warden";
import { BRIAR, THORN_OUTLINE } from "../../look/warden/colors";

/** where each of `count` thorns sits in a foe: in a row across its upper body, the row centred on its chest */
export function thornSpots(e: Enemy, count: number): Vec[] {
  const [cx, cy] = enemyCenter(e);
  const step = THORN_LOOK.w + THORN_LOOK.gap;
  return Array.from(
    { length: count },
    (_, i): Vec => [Math.round(cx + (i - (count - 1) / 2) * step), Math.round(cy - THORN_LOOK.rise)],
  );
}

/**
 * One thorn stuck in a foe, its base at (x, y): a green stem two pixels wide and four tall that leans its top toward
 * `side`, a rose tip, and a dark rim round it
 */
export function drawThorn(x: number, y: number, side: number): void {
  const { w, h, lean } = THORN_LOOK;
  const cells: [number, number, number][] = [];
  for (let row = 0; row < h; row++) {
    const shift = Math.round((row / (h - 1)) * lean) * side;
    for (let col = 0; col < w; col++) {
      const top = row === h - 1;
      cells.push([x + col + shift, y - row, top ? BRIAR.tip : col === 0 ? BRIAR.light : BRIAR.stem]);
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
