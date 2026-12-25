import { PLATE_W } from "../../../constants/depth";
import { Cutout, shard } from "../../../scene/cutout";
import type { PlatePaint } from "../../../scene/platePaint";
import { scale } from "../../../utils/color";
import { TAU } from "../../../utils/math";
import { Rng } from "../../../utils/rng";
import { GLACIER as G } from "../colors";
import { paintIcicleFront } from "./strata";

const SEED = 351;
const MOUNDS = [
  { x: 60, wide: 46, tall: 13 },
  { x: 250, wide: 34, tall: 9 },
  { x: 420, wide: 52, tall: 15 },
  { x: 566, wide: 30, tall: 10 },
] as const;

export function paintGlacierFront(sheet: PlatePaint): void {
  paintIcicleFront(sheet);
  const c = new Cutout(sheet);
  const r = new Rng(SEED);
  const dark = scale(G.ice[0], 0.62);
  for (const m of MOUNDS) {
    c.column(
      m.x - m.wide,
      m.x + m.wide,
      (x) => 181 - m.tall * Math.cos(((x - m.x) / m.wide) * (TAU / 4)) + Math.sin((x / PLATE_W) * TAU * 40) * 0.8,
      () => 180,
      dark,
    );
    for (let i = 0; i < 3; i++) shard(c, m.x + r.range(-14, 14), 182, r.range(12, 19), 2.6, r.range(-0.3, 0.3), dark);
  }
}
