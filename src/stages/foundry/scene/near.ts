import { PLATE_W } from "../../../constants/depth";
import { GROUND } from "../../../constants/stage";
import { Cutout, chain, gear, type Ink } from "../../../scene/cutout";
import type { PlatePaint } from "../../../scene/platePaint";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { SCENE_COLORS as SC } from "./palette";

const RECEDE = { from: 70, most: 0.62 } as const;
const PIPE_ROWS = [
  { y: 141, r: 3.4 },
  { y: 149, r: 2.2 },
] as const;
const RISERS = [38, 156, 276, 420, 548] as const;
const GEARS = [
  { x: 92, y: 142, r: 20, teeth: 12 },
  { x: 122, y: 150, r: 12, teeth: 8 },
  { x: 326, y: 138, r: 24, teeth: 14 },
  { x: 486, y: 146, r: 17, teeth: 10 },
  { x: 604, y: 144, r: 19, teeth: 12 },
] as const;
const TANKS = [
  { x: 204, wide: 34, tall: 30 },
  { x: 372, wide: 26, tall: 38 },
  { x: 514, wide: 30, tall: 26 },
] as const;

const plated =
  (x0: number): Ink =>
  (x, y) => {
    const seam = Math.floor(y - GROUND) % 11 === 0;
    const rivet = seam && Math.floor(x - x0) % 4 === 0;
    if (rivet) return SC.steel[3];
    return seam ? SC.steel[0] : scale(SC.steel[1], 0.94 + grain(Math.floor(x), Math.floor(y)) * 0.12);
  };

const rounded =
  (y0: number, r: number): Ink =>
  (_x, y) => {
    const v = (y - y0) / r;
    return v < -0.45 ? SC.steel[3] : v < 0.2 ? SC.steel[2] : SC.steel[1];
  };

export function paintFoundryNear(sheet: PlatePaint): void {
  const c = new Cutout(sheet);
  for (const g of GEARS) gear(c, g.x, g.y, g.r, g.teeth, SC.steel[2]);
  for (const t of TANKS) {
    c.box(t.x, GROUND - t.tall, t.x + t.wide, GROUND, plated(t.x));
    c.oval(t.x + t.wide / 2, GROUND - t.tall, t.wide / 2, 5, SC.steel[2]);
    c.oval(t.x + t.wide / 2, GROUND - t.tall * 0.55, 3, 3, SC.window[1]);
    c.oval(t.x + t.wide / 2, GROUND - t.tall * 0.55, 1.6, 1.6, SC.window[3]);
  }
  for (const x of RISERS) {
    c.box(x - 3, 112, x + 3, 146, (at) => SC.steel[at - x > 1 ? 3 : at - x > -1 ? 2 : 1]);
    c.box(x - 4.5, 124, x + 4.5, 128, SC.steel[3]);
    c.oval(x, 112, 5, 2.5, SC.steel[2]);
  }
  for (const p of PIPE_ROWS) c.box(0, p.y - p.r, PLATE_W, p.y + p.r, rounded(p.y, p.r));
  for (let x = 12; x < PLATE_W; x += 40)
    for (const p of PIPE_ROWS) c.box(x, p.y - p.r - 1, x + 3, p.y + p.r + 1, SC.steel[3]);
  c.box(0, 152, PLATE_W, GROUND, SC.steel[0]);
  c.light(mix(SC.steel[4], SC.heat, 0.35), SC.steel[0]);
  c.haze(SC.steel[0], RECEDE.from, RECEDE.most);
}

export function paintFoundryFront(sheet: PlatePaint): void {
  const c = new Cutout(sheet);
  const dark = scale(SC.steel[0], 0.6);
  c.box(20, 3, 190, 8, dark);
  c.box(60, 0, 66, 14, dark);
  c.box(150, 0, 156, 12, dark);
  for (const [x, low] of [
    [92, 34],
    [240, 26],
    [410, 34],
    [432, 22],
  ] as const)
    chain(c, x, -3, low, dark);
  gear(c, 330, -6, 26, 14, dark);
  gear(c, 200, 190, 26, 14, dark);
  gear(c, 520, 194, 30, 16, dark);
  c.box(350, 172, 452, 177, dark);
  for (const x of [364, 400, 436]) c.box(x, 169, x + 5, 180, dark);
}
