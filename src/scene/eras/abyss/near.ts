import { PLATE_W } from "../../../constants/depth";
import { GROUND } from "../../../constants/stage";
import { mix, scale } from "../../../utils/color";
import { TAU } from "../../../utils/math";
import { Rng } from "../../../utils/rng";
import { Cutout, chain, type Ink, shard } from "../../cutout";
import type { PlatePaint } from "../../platePaint";
import type { ScenePalette } from "../sceneDef";
import { CHUNK } from "./colors";

const SEED = 341;
const PARAPET = { merlon: 9, gap: 6, deep: 6 } as const;
const PARAPETS = [
  { from: 10, to: 92, top: 126 },
  { from: 236, to: 330, top: 120 },
  { from: 440, to: 536, top: 128 },
] as const;
const BANNERS = [44, 284, 488] as const;
const THRONS = [
  { x: 132, tall: 44, lean: 0.2 },
  { x: 188, tall: 30, lean: -0.25 },
  { x: 366, tall: 52, lean: -0.16 },
  { x: 404, tall: 34, lean: 0.24 },
  { x: 572, tall: 48, lean: 0.12 },
  { x: 616, tall: 28, lean: -0.3 },
] as const;

function parapet(c: Cutout, from: number, to: number, top: number, ink: Ink): void {
  const every = PARAPET.merlon + PARAPET.gap;
  c.column(
    from,
    to,
    (x) => top + ((x - from) % every < PARAPET.merlon ? 0 : PARAPET.deep) + (x > to - 16 ? (x - to + 16) * 1.1 : 0),
    () => GROUND,
    ink,
  );
  c.box(from - 3, top + PARAPET.deep + 3, to - 12, top + PARAPET.deep + 5, ink);
}

function banner(c: Cutout, x: number, top: number, cloth: number): void {
  c.column(
    x - 5,
    x + 5,
    () => top,
    (at) => top + 20 + Math.sin(at * 1.4) * 2.5 - Math.abs(at - x) * 0.6,
    (at) => scale(cloth, 0.8 + 0.25 * Math.sin(at * 1.1)),
  );
}

export function paintCitadelNear(sheet: PlatePaint, P: ScenePalette, k: number): void {
  const c = new Cutout(sheet);
  const stone = mix(P.tower, P.ridgeTop, 0.18);
  for (const t of THRONS) shard(c, t.x, GROUND, t.tall * (0.75 + 0.25 * k), 5, t.lean, stone);
  for (const p of PARAPETS) parapet(c, p.from, p.to, p.top, stone);
  for (const x of BANNERS) banner(c, x, 134, mix(CHUNK.rim, stone, 0.62));
  c.hills((x) => 152 + Math.sin((x / PLATE_W) * TAU * 7) * 2, scale(stone, 0.9));
  c.light(mix(P.towerRim, CHUNK.rim, 0.3 + 0.2 * k), scale(stone, 0.6));
  c.haze(P.sky[P.sky.length - 1], 124, 0.3);
}

export function paintCitadelFront(sheet: PlatePaint, P: ScenePalette): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED + 1);
  const dark = scale(P.tower, 0.55);
  for (const [x, low] of [
    [44, 34],
    [70, 22],
    [300, 28],
    [470, 35],
    [492, 20],
  ] as const)
    chain(c, x, -3, low, dark);
  for (const x of [120, 210, 380, 560]) {
    for (let i = -2; i <= 2; i++) shard(c, x + i * 7, 183, r.range(12, 20) - Math.abs(i) * 2, 2.4, i * 0.16, dark);
  }
}
