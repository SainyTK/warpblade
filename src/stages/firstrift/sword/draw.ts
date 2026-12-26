import { glowLine, hairline, polygon } from "../../../engine/frame";
import type { Ramp } from "../../../types/color";
import { hex, ramp, WHITE } from "../../../utils/color";

const INK = hex("#0a0c18");

export type SwordKind = "old" | "lost";

interface Make {
  blade: Ramp;
  guard: Ramp;
  long: number;
  half: number;
  cross: number;
  shine: number;
}

const GRIP = 6;
const POMMEL = 1.5;

const MAKES: Readonly<Record<SwordKind, Make>> = {
  old: {
    blade: ramp(["#4a5670", "#8c9cb8", "#dfe9f7"]),
    guard: ramp(["#3a3040", "#7a6a5c", "#c8b080"]),
    long: 25,
    half: 1.5,
    cross: 4.5,
    shine: 0.12,
  },
  lost: {
    blade: ramp(["#2f6fc8", "#7fd0ff", "#ffffff"]),
    guard: ramp(["#6a4210", "#d89a30", "#fff0b0"]),
    long: 31,
    half: 2.3,
    cross: 6.5,
    shine: 0.6,
  },
};

export interface SwordPose {
  x: number;
  y: number;
  angle: number;
  buried?: number;
  alpha?: number;
}

export function drawSword(kind: SwordKind, { x, y, angle, buried = 0, alpha = 1 }: SwordPose): void {
  const make = MAKES[kind];
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const at = (back: number, side: number): readonly [number, number] => [
    x - ux * back - uy * side,
    y - uy * back + ux * side,
  ];
  const tip = Math.max(buried, 0);
  const shoulder = Math.max(tip, 4);
  const body = (grow: number): (readonly [number, number])[] => [
    at(tip - grow, buried > 0 ? make.half + grow : 0),
    at(shoulder, make.half + grow),
    at(make.long + grow, make.half + grow),
    at(make.long + grow, -make.half - grow),
    at(shoulder, -make.half - grow),
    at(tip - grow, buried > 0 ? -make.half - grow : 0),
  ];
  const bar = (from: number, to: number, half: number): (readonly [number, number])[] => [
    at(from, half),
    at(to, half),
    at(to, -half),
    at(from, -half),
  ];
  polygon(body(0.8), INK, alpha);
  polygon(bar(make.long - 0.8, make.long + 2.3, make.cross + 0.8), INK, alpha);
  polygon(bar(make.long + 1, make.long + GRIP + POMMEL * 2 + 0.8, POMMEL + 0.5), INK, alpha);
  polygon(body(0), make.blade[1], alpha);
  polygon(
    [at(shoulder, 0), at(make.long, 0), at(make.long, -make.half), at(shoulder, -make.half)],
    make.blade[0],
    alpha,
  );
  hairline(...at(tip + 1, 0), ...at(make.long, 0), make.blade[2], alpha);
  polygon(bar(make.long + 1.5, make.long + GRIP + 1, 0.9), make.guard[0], alpha);
  polygon(bar(make.long, make.long + 1.6, make.cross), make.guard[1], alpha);
  hairline(...at(make.long, make.cross), ...at(make.long, -make.cross), make.guard[2], alpha);
  polygon(bar(make.long + GRIP + 1, make.long + GRIP + POMMEL * 2, POMMEL), make.guard[1], alpha);
  hairline(...at(make.long + 3, 0.2), ...at(make.long + GRIP, 0.2), make.guard[1], alpha);
  if (make.shine > 0) {
    glowLine(...at(tip, 0), ...at(make.long, 0), 9, make.blade[1], make.shine * alpha);
    hairline(...at(tip + 2, 0.4), ...at(tip + 7, 0.4), WHITE, alpha);
  }
}
