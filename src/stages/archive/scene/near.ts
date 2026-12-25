import { GROUND } from "../../../constants/stage";
import { Cutout, chain } from "../../../scene/cutout";
import type { PlatePaint } from "../../../scene/platePaint";
import type { Color } from "../../../types/color";
import { mix, scale } from "../../../utils/color";
import { Rng } from "../../../utils/rng";
import { SCENE } from "./palette";

const SEED = 371;
const PILES = [
  { x: 30, books: 9 },
  { x: 52, books: 5 },
  { x: 148, books: 7 },
  { x: 250, books: 12 },
  { x: 274, books: 6 },
  { x: 392, books: 8 },
  { x: 478, books: 5 },
  { x: 500, books: 11 },
  { x: 606, books: 7 },
] as const;
const COLUMNS = [
  { x: 96, tall: 40 },
  { x: 330, tall: 54 },
  { x: 556, tall: 34 },
] as const;
const SWELLS = [
  { x: 74, wide: 44, tall: 14 },
  { x: 216, wide: 28, tall: 9 },
  { x: 340, wide: 52, tall: 16 },
  { x: 470, wide: 30, tall: 10 },
  { x: 590, wide: 40, tall: 13 },
] as const;
const DIM = 0.5;

function pile(c: Cutout, r: Rng, x: number, base: number, books: number, cover: () => Color, pages: Color): void {
  let y = base;
  for (let i = 0; i < books; i++) {
    const half = r.range(7, 11) - i * 0.25;
    const thick = r.range(2.4, 3.8);
    const shift = r.range(-2, 2);
    const spine = cover();
    c.box(x + shift - half, y - thick, x + shift + half, y, spine);
    c.box(x + shift + half - 2.5, y - thick + 0.5, x + shift + half, y - 0.5, pages);
    y -= thick;
  }
}

function brokenColumn(c: Cutout, r: Rng, x: number, tall: number): void {
  const jag = Array.from({ length: 8 }, () => r.range(0, 6));
  c.column(
    x - 8,
    x + 8,
    (at) => GROUND - tall + jag[Math.floor((at - x + 8) / 2.1)],
    () => GROUND,
    (at) => (Math.floor(at - x + 8) % 4 === 0 ? SCENE.stone[1] : SCENE.stone[2]),
  );
  c.box(x - 11, GROUND - 6, x + 11, GROUND, SCENE.stone[2]);
}

export function paintArchiveNear(sheet: PlatePaint): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED);
  for (const p of COLUMNS) brokenColumn(c, r, p.x, p.tall);
  for (const p of PILES)
    pile(
      c,
      r,
      p.x,
      GROUND,
      p.books,
      () => mix(scale(r.pick(SCENE.spines), 0.9), SCENE.deepHaze, DIM),
      mix(SCENE.page[1], SCENE.haze, 0.4),
    );
  c.light(mix(SCENE.shaftGlow, SCENE.haze, 0.45), SCENE.stone[0]);
  c.haze(SCENE.haze, 122, 0.3);
}

export function paintArchiveFront(sheet: PlatePaint): void {
  const c = new Cutout(sheet);
  const dark = scale(SCENE.stone[0], 0.75);
  for (const [x, low] of [
    [70, 22],
    [360, 18],
  ] as const) {
    chain(c, x, -3, low, dark);
    c.oval(x, low + 8, 9, 3, dark);
    c.poly(
      [
        [x - 5, low + 1],
        [x + 5, low + 1],
        [x + 9, low + 8],
        [x - 9, low + 8],
      ],
      dark,
    );
  }
  const ink = scale(SCENE.ink[1], 0.7);
  for (const swell of SWELLS)
    c.column(
      swell.x - swell.wide,
      swell.x + swell.wide,
      (x) => 181 - swell.tall * Math.cos(((x - swell.x) / swell.wide) * (Math.PI / 2)) ** 1.4 + Math.sin(x * 0.5) * 0.6,
      () => 180,
      ink,
    );
}
