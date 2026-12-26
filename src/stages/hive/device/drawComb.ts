import { fleck, glow, hairline, polygon } from "../../../engine/frame";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";
import { GOLDEN, HUSK } from "../colors";
import type { CombSite } from "./sites";

const CELL = 4.1;
const ROWS = [
  [-0.5, 0.5],
  [-1, 0, 1],
  [-1.5, -0.5, 0.5, 1.5],
  [-1, 0, 1],
  [-0.5, 0.5],
] as const;
const ROW_STEP = CELL * 1.5;
const COLUMN_STEP = CELL * 1.74;
const CELLS = ROWS.flatMap((row, r) => row.map((c) => ({ c, r })));
const WAX_ROPE = 7;
const FLASH = 0.5;

type Dot = readonly [number, number];

const hexagon = (x: number, y: number, r: number): Dot[] =>
  Array.from({ length: 6 }, (_, i): Dot => {
    const a = (i / 6) * TAU + TAU / 12;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });

function rope(site: CombSite, top: number): void {
  for (const side of [-1, 1]) {
    for (let o = -0.5; o <= 0.5; o += 0.5) {
      hairline(site.x + side * 5 + o, top - WAX_ROPE, site.x + side * 3 + o, top, o ? HUSK[2] : HUSK[4]);
    }
  }
}

function foot(site: CombSite): void {
  polygon(
    [
      [site.x - 12, site.y],
      [site.x - 6, site.y - 5],
      [site.x + 6, site.y - 5],
      [site.x + 12, site.y],
    ],
    HUSK[1],
  );
  hairline(site.x - 6, site.y - 5, site.x + 6, site.y - 5, HUSK[3]);
}

function cell(x: number, y: number, full: number, t: number, i: number): void {
  polygon(hexagon(x, y, CELL + 0.9), HUSK[0]);
  polygon(hexagon(x, y, CELL + 0.1), HUSK[3]);
  polygon(hexagon(x, y, CELL - 0.7), full > 0 ? GOLDEN[1] : HUSK[1]);
  if (full <= 0) {
    hairline(x - 2, y + 2, x + 2, y + 2, HUSK[2]);
    return;
  }
  const shine = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.3);
  const level = (CELL - 0.8) * full;
  polygon(hexagon(x, y + (CELL - 0.8 - level), level), shine > 0.6 ? GOLDEN[3] : GOLDEN[2]);
  if (full >= 1) {
    hairline(x - 1.8, y - 1.6, x - 0.2, y - 2.4, GOLDEN[5]);
    fleck(x + 1.4, y + 1.2, GOLDEN[4]);
  }
}

function drips(site: CombSite, t: number): void {
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.45 + grain(i, site.x)) % 1;
    const x = site.x + (i - 1) * 5;
    const from = site.y - (site.hangs ? 0 : 3);
    hairline(x, from - 2, x, from + u * (site.hangs ? 9 : 3), GOLDEN[3]);
    fleck(x, from + u * (site.hangs ? 10 : 3), WHITE);
  }
}

export function drawComb(site: CombSite, filled: number, since: number, t: number): void {
  const bottom = site.y - (site.hangs ? CELL : 6 + CELL);
  const top = bottom - ROW_STEP * (ROWS.length - 1) - CELL;
  if (site.hangs) {
    rope(site, top);
  } else {
    foot(site);
  }
  const sway = site.hangs ? Math.sin(t * 1.3 + site.x) * 0.8 : 0;
  CELLS.forEach(({ c, r }, i) => {
    const share = filled * ROWS.length - (ROWS.length - 1 - r);
    cell(
      site.x + c * COLUMN_STEP + sway,
      bottom - (ROWS.length - 1 - r) * ROW_STEP,
      Math.max(0, Math.min(1, share)),
      t,
      i,
    );
  });
  const middle = (top + bottom) / 2;
  if (filled < 1) {
    glow(site.x, middle, 14, GOLDEN[2], 0.15 * filled);
    return;
  }
  drips(site, t);
  const fresh = Math.max(0, 1 - since / FLASH);
  glow(site.x, middle, 26 + 14 * fresh, GOLDEN[3], 0.34 + 0.1 * Math.sin(t * 2.4) + 0.5 * fresh);
}
