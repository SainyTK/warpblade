import { DEPTH, type Depth } from "../../../constants/depth";
import { GROUND } from "../../../constants/stage";
import { fleck, glow } from "../../../engine/frame";
import type { Point } from "../../../types/world";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { LIMELIGHT } from "../inks";

const CANDLE = 0xffb060;
const CHANDELIER: Point = { x: 320, y: 20 };
const HOUSE_LAMPS: readonly Point[] = [
  { x: 104, y: 64 },
  { x: 142, y: 77 },
  { x: 177, y: 83 },
  { x: 277, y: 55 },
  { x: 364, y: 55 },
  { x: 465, y: 83 },
  { x: 501, y: 77 },
  { x: 537, y: 64 },
];
const BOX_LAMPS: readonly Point[] = [
  { x: 49, y: 82 },
  { x: 109, y: 82 },
  { x: 167, y: 109 },
  { x: 221, y: 126 },
  { x: 419, y: 126 },
  { x: 473, y: 109 },
  { x: 531, y: 82 },
  { x: 590, y: 82 },
];
const CROWD = { seats: 16, left: 214, wide: 214, top: 104, deep: 20, watches: 3.4, ink: 0xb8f0ff } as const;

function lamps(places: readonly Point[], reach: number, strength: number, t: number): void {
  places.forEach(({ x, y }, i) => {
    const flicker = Math.sin(t * (7 + grain(i, 3) * 5) + i) * 0.5 + Math.sin(t * 17 + i * 2) * 0.25;
    glow(x, y, reach + flicker * 1.5, CANDLE, strength + flicker * 0.05);
  });
}

function watchers(t: number): void {
  for (let seat = 0; seat < CROWD.seats; seat++) {
    const clock = t / CROWD.watches + grain(seat, 11) * 7;
    const show = Math.floor(clock);
    if (grain(seat, show) < 0.62) {
      continue;
    }
    const u = clock - show;
    const open = Math.min(1, Math.sin(u * Math.PI) * 3);
    if (open < 0.3 || (u > 0.48 && u < 0.52)) {
      continue;
    }
    const x = CROWD.left + grain(seat, 5) * CROWD.wide;
    const y = CROWD.top + grain(seat, 9) * CROWD.deep;
    for (const side of [-1.25, 1.25]) {
      fleck(x + side, y, CROWD.ink, open);
      fleck(x + side, y + 0.5, CROWD.ink, open * 0.6);
    }
    glow(x, y, 5, CROWD.ink, 0.22 * open);
  }
}

export function drawHouse(depth: Depth, t: number): void {
  if (depth === DEPTH.sky) {
    const breath = Math.sin(t * 1.4) * 0.04;
    glow(CHANDELIER.x, CHANDELIER.y, 74, CANDLE, 0.4 + breath);
    for (let i = 0; i < 9; i++) {
      const spark = Math.sin(t * 3 + i * 2.3);
      if (spark > 0.75) {
        fleck(CHANDELIER.x + (grain(i, 2) - 0.5) * 60, CHANDELIER.y + grain(i, 4) * 26 - 6, WHITE, spark);
      }
    }
    lamps(HOUSE_LAMPS, 9, 0.28, t);
    watchers(t);
    return;
  }
  if (depth === DEPTH.far) {
    lamps(BOX_LAMPS, 13, 0.34, t);
    glow(CHANDELIER.x, GROUND - 20, 90, LIMELIGHT[2], 0.06);
  }
}
