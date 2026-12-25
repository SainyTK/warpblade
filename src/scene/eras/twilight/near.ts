import { PLATE_W } from "../../../constants/depth";
import { GROUND } from "../../../constants/stage";
import { mix, scale } from "../../../utils/color";
import { TAU } from "../../../utils/math";
import { Rng } from "../../../utils/rng";
import { Cutout, cluster, type Ink } from "../../cutout";
import type { PlatePaint } from "../../platePaint";
import type { ScenePalette } from "../sceneDef";
import { CRYSTAL, CRYSTAL_TEAL, STONE_LIGHT } from "./colors";

const SEED = 331;
const GROVES = [
  { x: 36, tall: 40, count: 7 },
  { x: 128, tall: 24, count: 5, teal: true },
  { x: 214, tall: 46, count: 8 },
  { x: 318, tall: 28, count: 5, teal: true },
  { x: 402, tall: 38, count: 6 },
  { x: 488, tall: 50, count: 8, teal: true },
  { x: 584, tall: 30, count: 6 },
] as const;
const MONOLITHS = [
  { x: 86, tall: 34, lean: 0.12 },
  { x: 268, tall: 42, lean: -0.1 },
  { x: 446, tall: 30, lean: 0.18 },
  { x: 540, tall: 38, lean: -0.14 },
] as const;

const facets =
  (tones: readonly number[], P: ScenePalette, base: number, tall: number): Ink =>
  (x, y) => {
    const up = (base - y) / tall;
    const face = Math.floor((x * 1.7 + y * 0.5) / 4) % 2 ? 0.86 : 1;
    return scale(mix(mix(P.ridge, tones[0], 0.7), tones[1], up * 0.8), face);
  };

export function paintVeilNear(sheet: PlatePaint, P: ScenePalette, k: number): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED);
  const rock = mix(P.tower, P.ridge, 0.35);
  for (const m of MONOLITHS) {
    const tip = m.x + m.lean * m.tall;
    c.poly(
      [
        [m.x - 7, GROUND],
        [tip - 5, GROUND - m.tall],
        [tip + 3, GROUND - m.tall - 5],
        [tip + 6, GROUND - m.tall + 2],
        [m.x + 7, GROUND],
      ],
      rock,
    );
  }
  for (const g of GROVES) {
    const tall = g.tall * (0.7 + 0.3 * k);
    cluster(c, r, g.x, GROUND, tall, g.count, facets("teal" in g ? CRYSTAL_TEAL : CRYSTAL, P, GROUND, tall));
  }
  c.hills((x) => 151 + Math.sin((x / PLATE_W) * TAU * 5) * 2 + Math.sin((x / PLATE_W) * TAU * 12) * 1.2, rock);
  c.light(STONE_LIGHT.high, scale(rock, 0.7));
  c.haze(P.sky[P.sky.length - 1], 120, 0.22);
}

export function paintVeilFront(sheet: PlatePaint, P: ScenePalette): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED + 1);
  const dark = scale(mix(P.tower, CRYSTAL[0], 0.35), 0.5);
  for (const [x, tall] of [
    [30, 30],
    [58, 18],
    [322, 34],
    [352, 20],
  ] as const)
    cluster(c, r, x, -2, -tall, 6, dark);
  for (const [x, tall] of [
    [110, 17],
    [248, 15],
    [430, 18],
    [560, 16],
  ] as const)
    cluster(c, r, x, 183, tall + 3, 7, dark);
}
