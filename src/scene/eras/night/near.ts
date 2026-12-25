import { PLATE_W } from "../../../constants/depth";
import { GROUND } from "../../../constants/stage";
import { mix, scale } from "../../../utils/color";
import { TAU } from "../../../utils/math";
import { Rng } from "../../../utils/rng";
import { Cutout, deadTree, hangingBranch, type Ink, tuft } from "../../cutout";
import type { PlatePaint } from "../../platePaint";
import type { ScenePalette } from "../sceneDef";
import { MOON_EDGE } from "./colors";

const SEED = 321;
const FENCES = [
  { from: 84, to: 172 },
  { from: 392, to: 500 },
] as const;
const CRYPTS = [230, 560] as const;

function headstone(c: Cutout, r: Rng, x: number, base: number, ink: Ink): void {
  const half = r.range(4, 6.5);
  const tall = r.range(12, 20);
  const lean = r.range(-0.16, 0.16);
  c.column(
    x - half,
    x + half,
    (at) => base - tall - Math.sqrt(Math.max(0, half * half - (at - x) ** 2)) * 0.7 + (at - x) * lean,
    () => base + 2,
    ink,
  );
  c.oval(x, base + 1, half + 4, 2.5, ink);
}

function cross(c: Cutout, x: number, base: number, tall: number, lean: number, ink: Ink): void {
  const top = base - tall;
  c.limb(x, base, x + lean * tall, top, 1.5, 1.2, ink);
  c.limb(
    x + lean * tall * 0.7 - 5,
    top + tall * 0.3 + lean * 5,
    x + lean * tall * 0.7 + 5,
    top + tall * 0.3 - lean * 5,
    1.2,
    1.2,
    ink,
  );
}

function fence(c: Cutout, from: number, to: number, base: number, ink: Ink): void {
  for (let x = from, i = 0; x <= to; x += 5.5, i++) {
    const tall = i % 5 === 0 ? 22 : 17;
    c.limb(x, base, x, base - tall, 0.5, 0.5, ink);
    c.poly(
      [
        [x - 1.6, base - tall],
        [x, base - tall - 4],
        [x + 1.6, base - tall],
      ],
      ink,
    );
  }
  for (const rise of [5, 14]) c.limb(from - 2, base - rise, to + 2, base - rise, 0.5, 0.5, ink);
}

function crypt(c: Cutout, x: number, base: number, ink: Ink, door: Ink): void {
  c.box(x - 17, base - 26, x + 17, base, ink);
  c.poly(
    [
      [x - 21, base - 26],
      [x, base - 40],
      [x + 21, base - 26],
    ],
    ink,
  );
  cross(c, x, base - 38, 13, 0, ink);
  c.column(
    x - 5,
    x + 5,
    (at) => base - 14 - Math.sqrt(Math.max(0, 25 - (at - x) ** 2)),
    () => base,
    door,
  );
}

export function paintGraveNear(sheet: PlatePaint, P: ScenePalette): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED);
  const stone = mix(P.tower, P.ridge, 0.4);
  const rise = (x: number): number =>
    149 + Math.sin((x / PLATE_W) * TAU * 3 + 1) * 3 + Math.sin((x / PLATE_W) * TAU * 8) * 1.5;
  deadTree(c, r, 34, GROUND, 82, 0.14, scale(stone, 0.8));
  deadTree(c, r, 346, GROUND, 74, -0.18, scale(stone, 0.8));
  for (const f of FENCES) fence(c, f.from, f.to, 152, scale(stone, 0.86));
  for (const x of CRYPTS) crypt(c, x, 151, stone, scale(stone, 0.5));
  for (const x of [62, 190, 274, 292, 318, 374, 516, 604, 624]) headstone(c, r, x, 150, stone);
  for (const x of [112, 206, 304, 440, 532, 588]) cross(c, x, 152, r.range(16, 22), r.range(-0.18, 0.18), stone);
  c.hills(rise, scale(stone, 0.88));
  for (let x = 6; x < PLATE_W; x += 23) tuft(c, r, x + r.range(-6, 6), GROUND, 5, r.range(8, 12), scale(stone, 0.8));
  c.light(MOON_EDGE, scale(stone, 0.6));
  c.haze(P.mist, 128, 0.12);
}

export function paintGraveFront(sheet: PlatePaint, P: ScenePalette): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED + 1);
  const dark = scale(P.tower, 0.42);
  hangingBranch(c, r, 14, -6, 0.42, 48, dark);
  hangingBranch(c, r, 380, -6, 2.62, 52, dark);
  fence(c, 150, 214, 188, dark);
  fence(c, 470, 520, 188, dark);
  for (const x of [40, 292, 420, 604]) tuft(c, r, x, 183, 13, 17, dark);
}
