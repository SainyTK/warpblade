import { PLATE_W } from "../../../constants/depth";
import { GROUND } from "../../../constants/stage";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";
import { Rng } from "../../../utils/rng";
import { Cutout, hangingBranch, type Ink, leaves, tuft } from "../../cutout";
import type { PlatePaint } from "../../platePaint";
import type { ScenePalette } from "../sceneDef";

const SEED = 301;
const COURSE = { tall: 5, wide: 9 } as const;
const HEDGES = [22, 92, 176, 262, 338, 402, 486, 604] as const;
const WALLS = [
  { x: 40, wide: 44, tall: 26 },
  { x: 214, wide: 36, tall: 20 },
  { x: 356, wide: 50, tall: 30 },
  { x: 540, wide: 40, tall: 22 },
] as const;
const DRUMS = [134, 304, 452, 512] as const;

const masonry =
  (stone: number): Ink =>
  (x, y) => {
    const course = Math.floor(y / COURSE.tall);
    const along = x + (course % 2) * (COURSE.wide / 2);
    if (y % COURSE.tall < 0.5 || along % COURSE.wide < 0.5) return scale(stone, 0.82);
    return scale(stone, 0.94 + grain(Math.floor(along / COURSE.wide), course) * 0.12);
  };

function wall(c: Cutout, r: Rng, x: number, wide: number, tall: number, ink: Ink): void {
  const door = x + wide * 0.56;
  const arch = wide * 0.17;
  const steps = Array.from({ length: Math.ceil(wide / 5) + 1 }, () => r.range(0, 6));
  c.column(
    x,
    x + wide,
    (at) => GROUND - tall + steps[Math.floor((at - x) / 5)] + Math.max(0, (at - x) / wide - 0.72) * tall * 1.6,
    (at) => {
      const u = (at - door) / arch;
      return Math.abs(u) < 1 ? GROUND - tall * 0.35 - Math.sqrt(1 - u * u) * tall * 0.3 : GROUND;
    },
    ink,
  );
}

export function paintDayNear(sheet: PlatePaint, P: ScenePalette): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED);
  const bank = (x: number): number =>
    150 + Math.sin((x / PLATE_W) * TAU * 4) * 2.5 + Math.sin((x / PLATE_W) * TAU * 9 + 1) * 1.6;
  const green = mix(P.moss, P.ridge, 0.42);
  const stone = mix(P.tower, P.stone, 0.4);
  for (const w of WALLS) wall(c, r, w.x, w.wide, w.tall, masonry(stone));
  for (const x of DRUMS) c.oval(x, GROUND - 6, 8, 7, masonry(scale(stone, 0.96)));
  c.hills(bank, (_x, y) => mix(green, scale(green, 0.8), (y - 148) / 8));
  for (const x of HEDGES)
    leaves(c, r, x, GROUND - 6, r.range(12, 20), r.range(7, 11), (_x, y) => scale(green, 0.78 + (GROUND - y) * 0.016));
  c.light(mix(P.towerRim, P.mossTip, 0.35), scale(green, 0.7));
  c.haze(P.sky[P.sky.length - 1], 120, 0.3);
}

export function paintDayFront(sheet: PlatePaint, P: ScenePalette): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED + 1);
  const dark = scale(P.vine, 0.42);
  for (const [x, angle] of [
    [40, 0.35],
    [330, 2.7],
  ] as const) {
    hangingBranch(c, r, x, -4, angle, 38, dark);
    leaves(c, r, x + Math.cos(angle) * 34, 6, 34, 13, dark);
    leaves(c, r, x + Math.cos(angle) * 8, 2, 26, 8, dark);
  }
  for (const x of [28, 118, 236, 372, 452, 566]) tuft(c, r, x, 182, r.range(9, 17), r.range(12, 18), dark);
}
