import { PLATE_W } from "../constants/depth";
import { GROUND } from "../constants/stage";
import type { Color } from "../types/color";
import { mix, scale } from "../utils/color";
import { grain } from "../utils/grain";
import type { ScenePalette } from "./eras/sceneDef";

export type GroundPaint = (x: number, y: number, P: ScenePalette) => Color;

const wrapped = (x: number): number => ((x % PLATE_W) + PLATE_W) % PLATE_W;

const PLANK = { wide: 16, deep: 7, posts: 64, post: 7 } as const;

export const boardwalk: GroundPaint = (wx, y, P) => {
  const x = wrapped(wx);
  const row = y - GROUND;
  if (row === 0) return P.groundLip;
  if (row === 1) return P.groundEdge;
  const plank = Math.floor(x / PLANK.wide);
  if (row < PLANK.deep) {
    if (x % PLANK.wide === 0) return P.mortar;
    if (row === 3 && (x % PLANK.wide === 2 || x % PLANK.wide === PLANK.wide - 2)) return P.stoneTop;
    return scale(P.stoneTop, 0.82 + grain(plank, 5) * 0.2 + (grain(x >> 2, row + plank * 3) - 0.5) * 0.16);
  }
  if (row === PLANK.deep) return P.mortar;
  const post = x % PLANK.posts;
  if (post < PLANK.post) return post === PLANK.post - 1 ? P.groundEdge : scale(P.stone, 0.95 - row * 0.008);
  const ripple = Math.sin(x * 0.3 + row * 1.9) + grain(x >> 4, row) > 1.72;
  const deep = mix(P.mortar, P.stone, 0.2 + 0.3 * grain(x >> 3, row >> 1));
  return ripple && row > 11 ? mix(deep, P.groundEdge, 0.5) : deep;
};

const EARTH = { turf: 4, stones: 9 } as const;

export const graveEarth: GroundPaint = (wx, y, P) => {
  const x = wrapped(wx);
  const row = y - GROUND;
  if (row === 0) return P.groundLip;
  if (row === 1) return P.groundEdge;
  if (row < EARTH.turf) return grain(x, row) > 0.4 ? P.stoneTop : scale(P.groundEdge, 0.7);
  const cell = Math.floor(x / EARTH.stones);
  const cx = cell * EARTH.stones + 2 + grain(cell, 11) * 5;
  const cy = 8 + grain(cell, 13) * 13;
  const far = Math.hypot((x - cx) / (2 + grain(cell, 17) * 2.6), (row - cy) / (1.4 + grain(cell, 19) * 1.2));
  if (grain(cell, 23) > 0.35 && far < 1) return row < cy ? scale(P.groundEdge, 0.9) : P.stoneTop;
  const layer = Math.sin(x * 0.05) * 1.6 + Math.sin(x * 0.17) * 0.8;
  const strata = Math.floor((row + layer) / 6) % 2 ? 0.92 : 1.05;
  return scale(P.stone, strata - row * 0.012 + (grain(x, row) - 0.5) * 0.1);
};

const RUNE_SLAB = { wide: 32, tall: 11, carved: 0.55, lit: 0.84 } as const;

export const runeSlabs: GroundPaint = (wx, y, P) => {
  const x = wrapped(wx);
  const row = y - GROUND;
  if (row === 0) return P.groundLip;
  if (row === 1) return P.groundEdge;
  const course = Math.floor((row - 2) / RUNE_SLAB.tall);
  const u = (x + (course % 2) * (RUNE_SLAB.wide / 2)) % RUNE_SLAB.wide;
  const v = (row - 2) % RUNE_SLAB.tall;
  const corner = Math.min(u, RUNE_SLAB.wide - 1 - u) + Math.min(v, RUNE_SLAB.tall - 1 - v);
  if (u === 0 || v === RUNE_SLAB.tall - 1 || corner < 2) return P.mortar;
  if (v === 0) return P.stoneTop;
  const slab = Math.floor((x + (course % 2) * (RUNE_SLAB.wide / 2)) / RUNE_SLAB.wide);
  const carved = grain(slab, course + 3);
  const mark = Math.abs(Math.abs(u - RUNE_SLAB.wide / 2) + Math.abs(v - 5) * 1.6 - 5) < 0.7;
  if (mark && carved > RUNE_SLAB.carved)
    return carved > RUNE_SLAB.lit ? mix(P.stone, P.mossTip, 0.6) : scale(P.stone, 0.72);
  return scale(P.stone, 1.02 - v * 0.018 + (grain(slab, course) - 0.5) * 0.12);
};

const BASTION = { wide: 40, tall: 11, trim: 5 } as const;

export const bastion: GroundPaint = (wx, y, P) => {
  const x = wrapped(wx);
  const row = y - GROUND;
  if (row === 0) return P.groundLip;
  if (row === 1) return P.groundEdge;
  if (row < BASTION.trim) return x % 8 === 0 ? P.mortar : row === 2 ? P.stoneTop : P.stone;
  if (row === BASTION.trim) return P.mortar;
  const course = Math.floor((row - BASTION.trim - 1) / BASTION.tall);
  const shifted = x + (course % 2) * (BASTION.wide / 2);
  const u = shifted % BASTION.wide;
  const v = (row - BASTION.trim - 1) % BASTION.tall;
  if (u === 0 || v === BASTION.tall - 1) return P.mortar;
  if (v === 0 || u === BASTION.wide - 1) return P.stoneTop;
  return scale(P.stone, 0.98 + (grain(Math.floor(shifted / BASTION.wide), course) - 0.5) * 0.16 - v * 0.012);
};
