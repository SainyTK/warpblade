import { disc, hairline, polygon } from "../../../engine/frame";
import type { Color, Ramp } from "../../../types/color";
import { TAU } from "../../../utils/math";

const RIM = 0.8;
const TOOTH = { tall: 0.24, half: 0.32 } as const;
const SPOKES = 4;

export interface GearLook {
  ramp: Ramp;
  ink: Color;
  teeth: number;
}

type Dot = readonly [x: number, y: number];

function outline(x: number, y: number, r: number, turn: number, teeth: number): Dot[] {
  const step = TAU / teeth;
  return Array.from({ length: teeth }, (_, i) => i * step + turn).flatMap((a): Dot[] =>
    (
      [
        [-TOOTH.half, 1],
        [-TOOTH.half * 0.7, 1 + TOOTH.tall],
        [TOOTH.half * 0.7, 1 + TOOTH.tall],
        [TOOTH.half, 1],
      ] as const
    ).map(([u, far]) => [x + Math.cos(a + u * step) * r * far, y + Math.sin(a + u * step) * r * far]),
  );
}

export function drawGear(x: number, y: number, r: number, turn: number, look: GearLook): void {
  const { ramp, ink, teeth } = look;
  polygon(outline(x, y, r + 0.9, turn, teeth), ink);
  polygon(outline(x, y, r, turn, teeth), ramp[2]);
  disc(x - 0.4, y - 0.4, r * RIM, ramp[3], 1);
  disc(x, y, r * RIM * 0.86, ramp[1], 1);
  for (let i = 0; i < SPOKES; i++) {
    const a = turn + (i / SPOKES) * TAU;
    const [ex, ey] = [x + Math.cos(a) * r * RIM * 0.84, y + Math.sin(a) * r * RIM * 0.84];
    hairline(x, y, ex, ey, ramp[2]);
    hairline(x, y + 0.5, ex, ey + 0.5, ramp[3]);
  }
  disc(x, y, r * 0.3, ramp[2], 1);
  disc(x - 0.3, y - 0.3, r * 0.17, ramp[4], 1);
}
