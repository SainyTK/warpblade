import { BODY_BREAK } from "../../constants/bossFight";
import { GROUND, RES } from "../../constants/stage";
import { glow, glowLine, place, projectX, projectY, putImage } from "../../engine/frame";
import { foeArtImage } from "../../foeArt";
import type { Color } from "../../types/color";
import type { Effect } from "../../types/effect";
import type { Enemy } from "../../types/enemy";
import type { SpriteImage } from "../../types/sprite";
import { mix, WHITE } from "../../utils/color";
import { clamp, TAU } from "../../utils/math";
import { enemyCenter } from "../enemies/enemy";
import { kindOf } from "../enemies/kinds";
import { fxRng } from "../state";

const B = BODY_BREAK;

interface Speck {
  dx: number;
  dy: number;
  color: Color;
  /** on the line where two pieces part */
  seam: boolean;
}

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  specks: Speck[];
}

const lastPicture = (e: Enemy): SpriteImage => {
  e.stun = 1;
  return foeArtImage(e) ?? kindOf(e.type).draw(e, 0);
};

function seedsIn(s: SpriteImage, count: number): [number, number][] {
  const box = s.box ?? { x0: 0, y0: 0, x1: s.w - 1, y1: s.h - 1 };
  const seeds: [number, number][] = [];
  for (let tries = 0; tries < count * B.tries && seeds.length < count; tries++) {
    const i = fxRng.int(box.x0, box.x1);
    const j = fxRng.int(box.y0, box.y1);
    if (s.d[j * s.w + i]) seeds.push([i, j]);
  }
  return seeds;
}

function nearestTwo(seeds: readonly (readonly [number, number])[], i: number, j: number): [at: number, seam: boolean] {
  let at = 0;
  let best = Number.POSITIVE_INFINITY;
  let next = Number.POSITIVE_INFINITY;
  seeds.forEach(([sx, sy], n) => {
    const d = Math.hypot(sx - i, sy - j);
    if (d < best) {
      next = best;
      best = d;
      at = n;
    } else if (d < next) next = d;
  });
  return [at, next - best < B.seam];
}

/** the body's last picture cut into pieces, each thrown away from the middle; sizes in image pixels */
function cut(e: Enemy, count: number): Piece[] {
  const s = lastPicture(e);
  const seeds = seedsIn(s, count);
  const flip = e.face < 0 ? -1 : 1;
  const k = Math.max(1, Math.round(RES / s.res));
  const [cx, cy] = enemyCenter(e);
  const pieces = seeds.map(([sx, sy]): Piece => {
    const x = e.x * RES + flip * (sx - s.ox) * k;
    const y = e.y * RES + (sy - s.oy) * k;
    const a = Math.atan2(y - cy * RES, x - cx * RES) + fxRng.range(-0.4, 0.4);
    const v = fxRng.range(B.throw[0], B.throw[1]);
    return {
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - fxRng.range(B.lift[0], B.lift[1]),
      spin: fxRng.range(-B.spin, B.spin),
      specks: [],
    };
  });
  for (let j = 0; j < s.h; j++)
    for (let i = 0; i < s.w; i++) {
      const color = s.d[j * s.w + i];
      if (!color || !seeds.length) continue;
      const [at, seam] = nearestTwo(seeds, i, j);
      for (let v = 0; v < k; v++)
        for (let u = 0; u < k; u++)
          pieces[at].specks.push({
            dx: flip * (i - seeds[at][0]) * k + u,
            dy: (j - seeds[at][1]) * k + v,
            color,
            seam,
          });
    }
  return pieces;
}

function drawPiece(p: Piece, since: number, heat: number, light: Color, alpha: number): void {
  const floor = GROUND * RES - 2;
  const fall = p.y + p.vy * since + (B.gravity / 2) * since * since;
  const down = fall >= floor;
  const y = Math.min(fall, floor);
  const x = p.x + p.vx * since;
  const turn = since > 0 && !down ? p.spin * since * TAU : p.spin;
  const ca = since > 0 ? Math.cos(turn) : 1;
  const sn = since > 0 ? Math.sin(turn) : 0;
  const ox = projectX(0) * RES;
  const oy = projectY(0) * RES;
  for (const { dx, dy, color, seam } of p.specks) {
    const ix = Math.floor(ox + x + dx * ca - dy * sn);
    const iy = Math.floor(oy + y + dx * sn + dy * ca);
    const c = seam && heat > 0 ? mix(color, heat > 0.7 ? WHITE : light, clamp(heat * 1.2)) : color;
    putImage(ix, iy, c, alpha);
    if (since > 0) putImage(ix + 1, iy, c, alpha);
  }
}

/** the fallen body: light runs through its seams while the world crawls, then it comes apart in its own pieces */
export function createBodyBreak(e: Enemy, light: Color, count: number, clock: () => number): Effect {
  const pieces = cut(e, count);
  const [cx, cy] = enemyCenter(e);
  return {
    update: () => clock() < B.at + B.fall,
    drawBack() {
      const t = clock();
      const since = Math.max(0, t - B.at);
      const heat = since > 0 ? 1 - since / B.cool : (t / B.at) ** 1.5;
      const alpha = clamp((B.fall - since) / B.fade);
      for (const p of pieces) drawPiece(p, since, heat, light, alpha);
    },
    draw() {
      const t = clock();
      const since = t - B.at;
      place();
      if (since < 0) {
        const k = clamp(t / B.at);
        glow(cx, cy, 24 + 26 * k, light, 0.1 + 0.25 * k);
        return;
      }
      const k = 1 - since / B.beam;
      if (k <= 0) return;
      glowLine(cx, 0, cx, GROUND, B.beamWidth * k, light, 0.7 * k);
      glowLine(cx, 0, cx, GROUND, B.beamWidth * 0.3 * k, WHITE, 0.7 * k);
      glow(cx, cy, 60 * k, light, 0.7 * k);
    },
  };
}
