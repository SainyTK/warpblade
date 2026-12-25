import { PLATE_FW, PLATE_W } from "../../constants/depth";
import { FH, GROUND, RES } from "../../constants/stage";
import type { Color } from "../../types/color";
import { mix } from "../../utils/color";
import { smooth } from "../../utils/math";
import type { PlatePaint } from "../platePaint";

export type Ink = Color | ((x: number, y: number) => Color);
export type Spot = readonly [x: number, y: number];

const LIT = { edge: 0.6, inner: 0.26 } as const;
const SHADED = 0.45;

const wrap = (ix: number): number => ((ix % PLATE_FW) + PLATE_FW) % PLATE_FW;

export class Cutout {
  constructor(private readonly sheet: PlatePaint) {}

  private pixel(ix: number, iy: number, ink: Ink): void {
    if (iy < 0 || iy >= FH) return;
    const c = typeof ink === "function" ? ink((ix + 0.5) / RES, (iy + 0.5) / RES) : ink;
    if (c) this.sheet.plate[iy * PLATE_FW + wrap(ix)] = c;
  }

  dot(x: number, y: number, ink: Ink): void {
    this.pixel(Math.floor(x * RES), Math.floor(y * RES), ink);
  }

  column(x0: number, x1: number, top: (x: number) => number, bottom: (x: number) => number, ink: Ink): void {
    for (let ix = Math.round(x0 * RES); ix < x1 * RES; ix++) {
      const x = (ix + 0.5) / RES;
      const last = Math.round(bottom(x) * RES);
      for (let iy = Math.round(top(x) * RES); iy < last; iy++) this.pixel(ix, iy, ink);
    }
  }

  box(x0: number, y0: number, x1: number, y1: number, ink: Ink): void {
    this.column(
      x0,
      x1,
      () => y0,
      () => y1,
      ink,
    );
  }

  hills(top: (x: number) => number, ink: Ink, bottom = GROUND): void {
    this.column(0, PLATE_W, top, () => bottom, ink);
  }

  oval(cx: number, cy: number, rx: number, ry: number, ink: Ink): void {
    const reach = (x: number): number => ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
    this.column(
      cx - rx,
      cx + rx,
      (x) => cy - reach(x),
      (x) => cy + reach(x),
      ink,
    );
  }

  limb(x0: number, y0: number, x1: number, y1: number, r0: number, r1: number, ink: Ink): void {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * RES));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const r = (r0 + (r1 - r0) * u) * RES;
      const cx = (x0 + (x1 - x0) * u) * RES;
      const cy = (y0 + (y1 - y0) * u) * RES;
      const reach = Math.max(0, Math.floor(r));
      for (let v = -reach; v <= reach; v++)
        for (let w = -reach; w <= reach; w++)
          if (v * v + w * w <= r * r + 0.3) this.pixel(Math.round(cx + w), Math.round(cy + v), ink);
    }
  }

  curve(spots: readonly Spot[], r0: number, r1: number, ink: Ink): void {
    for (let i = 1; i < spots.length; i++) {
      const from = r0 + ((r1 - r0) * (i - 1)) / (spots.length - 1);
      const to = r0 + ((r1 - r0) * i) / (spots.length - 1);
      this.limb(spots[i - 1][0], spots[i - 1][1], spots[i][0], spots[i][1], from, to, ink);
    }
  }

  poly(spots: readonly Spot[], ink: Ink): void {
    const ys = spots.map(([, y]) => y * RES);
    for (let iy = Math.floor(Math.min(...ys)); iy <= Math.max(...ys); iy++) {
      const xs: number[] = [];
      spots.forEach(([x, y], i) => {
        const [nx, ny] = spots[(i + 1) % spots.length];
        const yc = iy + 0.5;
        if (y * RES <= yc !== ny * RES <= yc) xs.push((x + ((yc / RES - y) / (ny - y)) * (nx - x)) * RES);
      });
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let ix = Math.round(xs[k]); ix < Math.round(xs[k + 1]); ix++) this.pixel(ix, iy, ink);
    }
  }

  light(lit: Color, shade: Color): void {
    const from = this.sheet.plate.slice();
    const empty = (ix: number, iy: number): boolean => iy >= 0 && from[iy * PLATE_FW + wrap(ix)] === 0;
    for (let iy = 0; iy < FH; iy++)
      for (let ix = 0; ix < PLATE_FW; ix++) {
        const i = iy * PLATE_FW + ix;
        if (!from[i]) continue;
        const edge = empty(ix + 1, iy) || empty(ix, iy - 1);
        if (edge) this.sheet.plate[i] = mix(from[i], lit, LIT.edge);
        else if (empty(ix + 2, iy - 1) || empty(ix + 1, iy - 2)) this.sheet.plate[i] = mix(from[i], lit, LIT.inner);
        else if (empty(ix - 1, iy)) this.sheet.plate[i] = mix(from[i], shade, SHADED);
      }
  }

  haze(color: Color, from: number, most: number): void {
    for (let iy = Math.floor(from * RES); iy < GROUND * RES; iy++) {
      const k = smooth(from, GROUND, iy / RES) * most;
      for (let i = iy * PLATE_FW, end = i + PLATE_FW; i < end; i++)
        if (this.sheet.plate[i]) this.sheet.plate[i] = mix(this.sheet.plate[i], color, k);
    }
  }
}
