import { PLATE_W } from "../../../constants/depth";
import { GROUND } from "../../../constants/stage";
import { Cutout, type Ink, mushroom } from "../../../scene/cutout";
import type { ScenePalette } from "../../../scene/eras/sceneDef";
import type { PlatePaint } from "../../../scene/platePaint";
import { mix, scale } from "../../../utils/color";
import { TAU } from "../../../utils/math";
import { Rng } from "../../../utils/rng";
import type { SceneTones } from "./tones";

const SEED = 361;
const CAPS = [
  { x: 44, tall: 46, cap: 22 },
  { x: 74, tall: 24, cap: 12 },
  { x: 168, tall: 34, cap: 17 },
  { x: 262, tall: 54, cap: 25 },
  { x: 292, tall: 22, cap: 11 },
  { x: 384, tall: 38, cap: 19 },
  { x: 470, tall: 28, cap: 14 },
  { x: 500, tall: 50, cap: 23 },
  { x: 596, tall: 32, cap: 16 },
] as const;
const ARCHES = [
  { from: 104, to: 158, rise: 30 },
  { from: 316, to: 372, rise: 38 },
  { from: 534, to: 584, rise: 28 },
] as const;

const SPOTS = [
  [-0.5, -0.24, 0.13],
  [-0.12, -0.42, 0.17],
  [0.34, -0.3, 0.14],
  [0.66, -0.14, 0.08],
  [0.08, -0.12, 0.09],
  [-0.76, -0.08, 0.07],
] as const;

const capInk =
  (T: SceneTones, x0: number, y0: number, cap: number, glow: number): Ink =>
  (x, y) => {
    for (const [sx, sy, r] of SPOTS)
      if (Math.hypot((x - x0) / cap - sx, (y - y0) / cap - sy) < r) return mix(T.trunkRim, glow, 0.5);
    const under = (y - y0) / cap > 0;
    return mix(T.trunkNear, glow, under ? 0.05 : 0.2 - ((y - y0) / cap) * 0.12);
  };

export function paintBlightNear(sheet: PlatePaint, P: ScenePalette, T: SceneTones): void {
  const c = new Cutout(sheet);
  const root = mix(T.trunkNear, T.root, 0.5);
  for (const a of ARCHES)
    c.curve(
      Array.from({ length: 13 }, (_, i) => {
        const u = i / 12;
        return [a.from + (a.to - a.from) * u, GROUND - Math.sin(u * Math.PI) * a.rise] as const;
      }),
      3.6,
      2.4,
      root,
    );
  for (const [i, m] of CAPS.entries())
    mushroom(
      c,
      m.x,
      GROUND,
      m.tall,
      m.cap,
      mix(T.trunkFar, T.trunkRim, 0.3),
      capInk(T, m.x + Math.sin(m.x) * m.tall * 0.12, GROUND - m.tall, m.cap, i % 2 ? T.glowA : T.glowB),
    );
  c.hills((x) => 151 + Math.sin((x / PLATE_W) * TAU * 6) * 2 + Math.sin((x / PLATE_W) * TAU * 17) * 1, root);
  c.light(mix(T.trunkRim, T.shaft, 0.4), scale(T.trunkNear, 0.6));
  c.haze(P.sky[P.sky.length - 1], 124, 0.24);
}

export function paintBlightFront(sheet: PlatePaint, T: SceneTones): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED);
  const dark = scale(T.canopy, 0.9);
  for (const x of [20, 46, 60, 300, 322, 346, 498]) {
    const low = r.range(20, 35);
    c.curve(
      [
        [x, -3],
        [x + r.range(-6, 6), low * 0.5],
        [x + r.range(-10, 10), low],
      ],
      3.2,
      0.6,
      dark,
    );
  }
  for (const x of [126, 146, 404, 424, 580]) mushroom(c, x, 186, r.range(12, 17), r.range(7, 12), dark, dark);
}
