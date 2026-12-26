import { GROUND } from "../../../constants/stage";
import { ellipseRing, fleck, glow, hairline, shade } from "../../../engine/frame";
import { grain } from "../../../utils/grain";
import { clamp } from "../../../utils/math";
import { LIMELIGHT } from "../inks";
import { burnShare, headOf, type Lamp, lampLit, POOL_HALF, poolX } from "./lamp";

const BEAM = { lens: 5, strength: 0.34, fadeShare: 0.12, dying: 0.16, blink: 26 } as const;
const MOTES = 16;
const POOL_DEEP = 7;

function strengthOf(lamp: Lamp, t: number): number {
  const share = burnShare(lamp);
  const fade = clamp(share / BEAM.fadeShare);
  const blinking = share < BEAM.dying && Math.floor(t * BEAM.blink) % 2 === 0;
  return fade * (blinking ? 0.55 : 1);
}

function cone(lamp: Lamp, k: number): void {
  const head = headOf(lamp);
  const foot = poolX(lamp);
  const tall = GROUND - head.y;
  shade(
    Math.min(head.x, foot) - POOL_HALF,
    head.y,
    Math.max(head.x, foot) + POOL_HALF,
    GROUND,
    (x, y, out) => {
      const u = (y - head.y) / tall;
      const middle = head.x + (foot - head.x) * u;
      const half = BEAM.lens + (POOL_HALF - BEAM.lens) * u;
      const off = Math.abs(x - middle) / half;
      if (off >= 1) {
        return;
      }
      out.c = LIMELIGHT[off < 0.6 ? 4 : 3];
      out.a = k * BEAM.strength * (1 - off * off * 0.7) * (1.1 - u * 0.45);
    },
    { soft: true },
  );
}

function pool(x: number, k: number): void {
  for (let row = 0; row < POOL_DEEP; row++) {
    const half = POOL_HALF * Math.sqrt(1 - (row / POOL_DEEP) ** 2);
    hairline(x - half, GROUND + row * 0.5, x + half, GROUND + row * 0.5, LIMELIGHT[row < 2 ? 4 : 3], k * 0.85);
  }
  ellipseRing(x, GROUND, POOL_HALF, 3.4, LIMELIGHT[4], k);
  glow(x, GROUND - 6, POOL_HALF * 1.5, LIMELIGHT[3], 0.42 * k);
}

function motes(lamp: Lamp, k: number, t: number): void {
  const head = headOf(lamp);
  const foot = poolX(lamp);
  for (let i = 0; i < MOTES; i++) {
    const u = 0.15 + ((grain(i, 3) + t * 0.05 * (1 + grain(i, 5))) % 0.85);
    const half = (BEAM.lens + (POOL_HALF - BEAM.lens) * u) * 0.8;
    const x = head.x + (foot - head.x) * u + Math.sin(t * 0.8 + i) * half * (grain(i, 7) * 2 - 1);
    fleck(x, head.y + (GROUND - head.y) * u, LIMELIGHT[4], k * 0.9);
  }
}

export function drawLight(lamp: Lamp, t: number): void {
  if (!lampLit(lamp)) {
    return;
  }
  const k = strengthOf(lamp, t);
  cone(lamp, k);
  pool(poolX(lamp), k);
  motes(lamp, k, t);
}
