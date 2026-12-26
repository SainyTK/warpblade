import { GROUND } from "../../../constants/stage";
import { circle, disc, glow, hairline, polygon, sparkle } from "../../../engine/frame";
import type { Ramp } from "../../../types/color";
import { WHITE } from "../../../utils/color";
import { TAU } from "../../../utils/math";
import { IRON, LIMELIGHT } from "../inks";
import { coolShare, headOf, type Lamp, lampLit, lampReady, poolX } from "./lamp";

const INK = 0x08040c;
const FEET = 9;
const HOUSING = { back: 9, front: 7, half: 6, lens: 6.4 } as const;
const REST_ANGLE = 0.9;
const RIM_STEPS = 48;

type Dot = readonly [x: number, y: number];

function legs(x: number, top: number): void {
  for (const foot of [-FEET, 0, FEET]) {
    for (const [off, c] of [
      [-0.8, INK],
      [0.8, INK],
      [-0.3, LIMELIGHT[1]],
      [0.2, LIMELIGHT[2]],
    ] as const) {
      hairline(x + off * 0.5, top, x + foot + off, GROUND, c);
    }
  }
  hairline(x - FEET * 0.55, GROUND - 14, x + FEET * 0.55, GROUND - 14, LIMELIGHT[1]);
}

const aimOf = (lamp: Lamp): number => {
  const head = headOf(lamp);
  return lampLit(lamp) ? Math.atan2(GROUND - head.y, poolX(lamp) - head.x) : REST_ANGLE;
};

function housing(x: number, y: number, angle: number, metal: Ramp): void {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const turned = (points: readonly Dot[]): Dot[] =>
    points.map(([u, v]) => [x + u * cos - v * sin, y + u * sin + v * cos]);
  const shell = (grow: number): Dot[] => [
    [-HOUSING.back - grow, -HOUSING.half * 0.55 - grow],
    [HOUSING.front + grow, -HOUSING.half - grow],
    [HOUSING.front + grow, HOUSING.half + grow],
    [-HOUSING.back - grow, HOUSING.half * 0.55 + grow],
  ];
  polygon(turned(shell(0.9)), INK);
  polygon(turned(shell(0)), metal[1]);
  polygon(
    turned([
      [-HOUSING.back, -HOUSING.half * 0.55],
      [HOUSING.front, -HOUSING.half],
      [HOUSING.front, -HOUSING.half * 0.3],
      [-HOUSING.back, -HOUSING.half * 0.1],
    ]),
    metal[2],
  );
  for (const u of [-HOUSING.back * 0.4, HOUSING.front * 0.35]) {
    const [[ax, ay], [bx, by]] = turned([
      [u, -HOUSING.half * 0.85],
      [u, HOUSING.half * 0.85],
    ]);
    hairline(ax, ay, bx, by, LIMELIGHT[2]);
  }
}

function lens(lamp: Lamp, angle: number, t: number): void {
  const head = headOf(lamp);
  const x = head.x + Math.cos(angle) * HOUSING.front;
  const y = head.y + Math.sin(angle) * HOUSING.front;
  if (lampLit(lamp)) {
    disc(x, y, HOUSING.lens * 0.8, WHITE, 1);
    glow(x, y, 20, LIMELIGHT[3], 0.8);
    return;
  }
  if (lampReady(lamp)) {
    const beat = 0.5 + 0.5 * Math.sin(t * 5);
    disc(x, y, HOUSING.lens * 0.7, LIMELIGHT[3], 1);
    disc(x, y, HOUSING.lens * 0.4, WHITE, 1);
    glow(x, y, 16 + beat * 7, LIMELIGHT[2], 0.4 + beat * 0.35);
    sparkle(x, y, 2 + beat * 3, WHITE, LIMELIGHT[3], 0.3);
    return;
  }
  disc(x, y, HOUSING.lens * 0.7, IRON[0], 1);
  circle(x, y, 1.2, LIMELIGHT[0]);
}

function warming(lamp: Lamp): void {
  const { x, y } = headOf(lamp);
  const steps = Math.round((1 - coolShare(lamp)) * RIM_STEPS);
  for (let i = 0; i < steps; i++) {
    const a = (i / RIM_STEPS) * TAU - TAU / 4;
    circle(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 0.5, LIMELIGHT[1]);
  }
}

export function drawStand(lamp: Lamp, t: number): void {
  const { x, y } = headOf(lamp);
  const angle = aimOf(lamp);
  legs(x, y + 5);
  housing(x, y, angle, IRON);
  lens(lamp, angle, t);
  if (!lampReady(lamp) && !lampLit(lamp)) {
    warming(lamp);
  }
}
