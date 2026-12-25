import { DEPTH, PLATE_W } from "../../../constants/depth";
import { GROUND, W } from "../../../constants/stage";
import { hairline } from "../../../engine/frame";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";
import { wrapPlateX } from "../../../utils/plateWrap";
import { Rng } from "../../../utils/rng";
import { Cutout, deadTree, hangingBranch, reeds, tuft } from "../../cutout";
import type { PlatePaint } from "../../platePaint";
import { scrollOf } from "../../world";
import type { ScenePalette } from "../sceneDef";
import { RAIN_COLORS as RC } from "./palette";

const SEED = 311;
const TREES = [
  { x: 58, tall: 78, lean: 0.12 },
  { x: 206, tall: 58, lean: -0.2 },
  { x: 352, tall: 86, lean: -0.08 },
  { x: 498, tall: 64, lean: 0.22 },
  { x: 596, tall: 48, lean: -0.1 },
] as const;
const REED_BEDS = [16, 108, 150, 256, 304, 410, 446, 548, 628] as const;
const MARSH_GREEN = 0x33463c;
const WATER_TOP = 149;

export function paintMarshNear(sheet: PlatePaint, P: ScenePalette): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED);
  const bark = mix(P.tower, MARSH_GREEN, 0.45);
  const water = (x: number, y: number): number => {
    const glint = Math.sin(x * 0.35 + Math.floor(y * 2) * 2.1) + Math.sin((x / PLATE_W) * TAU * 31 + y * 3);
    return mix(mix(P.ridge, P.mist, 0.32), RC.sheen, glint > 1.25 ? 0.5 : 0.04);
  };
  c.box(0, WATER_TOP, PLATE_W, GROUND, water);
  for (const t of TREES) deadTree(c, r, t.x, GROUND, t.tall, t.lean, bark);
  for (const x of REED_BEDS) {
    c.oval(x, GROUND, r.range(16, 26), r.range(4, 7), scale(bark, 0.92));
    reeds(c, r, x, GROUND - 3, 9, r.range(20, 30), mix(bark, P.mossTip, 0.22 + grain(x, 3) * 0.12));
  }
  c.light(mix(P.towerRim, P.mist, 0.35), scale(bark, 0.7));
  c.haze(P.mist, 128, 0.16);
}

const GLINTS = Array.from({ length: 34 }, (_, i) => ({
  x: grain(i, 31) * PLATE_W,
  y: WATER_TOP + 0.5 + grain(i, 33) * (GROUND - WATER_TOP - 1),
  long: 5 + grain(i, 35) * 13,
  pace: 1.5 + grain(i, 37) * 3,
  phase: grain(i, 39) * TAU,
}));

export function drawMarshGlints(t: number): void {
  const scrolled = scrollOf(DEPTH.near);
  for (const g of GLINTS) {
    const x = wrapPlateX(g.x + t * g.pace - scrolled);
    if (x > W) continue;
    const shine = Math.sin(t * 1.4 + g.phase);
    if (shine > 0) hairline(x + scrolled, g.y, x + scrolled + g.long * shine, g.y, RC.sheen, 0.25 + shine * 0.6);
  }
}

export function paintMarshFront(sheet: PlatePaint, P: ScenePalette): void {
  const c = new Cutout(sheet);
  const r = new Rng(SEED + 1);
  const dark = scale(mix(P.tower, MARSH_GREEN, 0.3), 0.4);
  hangingBranch(c, r, 90, -5, 0.5, 40, dark);
  hangingBranch(c, r, 420, -5, 2.6, 46, dark);
  for (const x of [70, 96, 118, 392, 408, 436])
    c.curve(
      [
        [x, -2],
        [x + 2, 14],
        [x - 1, r.range(24, 34)],
      ],
      1,
      0.4,
      dark,
    );
  for (const x of [24, 160, 292, 350, 508, 590]) tuft(c, r, x, 183, r.range(12, 20), 18, dark);
}
