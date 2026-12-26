import { GROUND } from "../../../constants/stage";
import { disc, fleck, glow, hairline, polygon, sparkle } from "../../../engine/frame";
import type { Color } from "../../../types/color";
import { mix, WHITE } from "../../../utils/color";
import { TAU } from "../../../utils/math";
import { BRASS } from "../inks";
import { drawGear } from "../machinery/gear";
import { type Clock, clockReady, DIAL, hourLeft, ringShare } from "./clock";

const INK = 0x120a10;
const IRON = [0x2a2434, 0x443c54, 0x6a6080, 0x9a90b0] as const;
const FACE = { cold: 0x3a2c30, warm: 0xc89048, lit: 0xfff2c8 } as const;
const NOON = -TAU / 4;
const HOURS = 12;
const BASE = 8;
const POST = 2.2;

function post(x: number, top: number): void {
  polygon(
    [
      [x - BASE - 1, GROUND],
      [x - BASE + 2, GROUND - 6],
      [x - POST - 1, GROUND - 9],
      [x - POST - 1, top],
      [x + POST + 1, top],
      [x + POST + 1, GROUND - 9],
      [x + BASE - 2, GROUND - 6],
      [x + BASE + 1, GROUND],
    ],
    INK,
  );
  polygon(
    [
      [x - BASE, GROUND],
      [x - BASE + 3, GROUND - 5],
      [x - POST, GROUND - 8],
      [x - POST, top],
      [x + POST, top],
      [x + POST, GROUND - 8],
      [x + BASE - 3, GROUND - 5],
      [x + BASE, GROUND],
    ],
    IRON[1],
  );
  for (const lean of [-1, -0.5]) {
    hairline(x + lean, top, x + lean, GROUND - 7, IRON[lean === -1 ? 2 : 3]);
  }
  for (const band of [GROUND - 9, GROUND - 24, top + 3]) {
    hairline(x - POST - 0.5, band, x + POST + 0.5, band, BRASS[3]);
    hairline(x - POST - 0.5, band + 0.5, x + POST + 0.5, band + 0.5, BRASS[1]);
  }
}

function hand(x: number, y: number, a: number, far: number, c: Color): void {
  for (const off of [-0.25, 0.25]) {
    hairline(x + off, y + off, x + Math.cos(a) * far + off, y + Math.sin(a) * far + off, c);
  }
}

function face(clock: Clock, y: number, t: number): void {
  const { x } = clock;
  const ready = clockReady(clock);
  const beat = 0.5 + 0.5 * Math.sin(t * 10);
  const dial = ready ? mix(FACE.lit, WHITE, beat) : mix(FACE.cold, FACE.warm, clock.wound * 0.55);
  disc(x, y, DIAL.radius + 0.9, INK, 1);
  disc(x, y, DIAL.radius, BRASS[ready ? 3 : 2], 1);
  disc(x, y, DIAL.radius - 1.6, BRASS[1], 1);
  disc(x, y, DIAL.radius - 2.2, dial, 1);
  const mark = ready ? BRASS[1] : INK;
  for (let hour = 0; hour < HOURS; hour++) {
    const a = NOON + (hour / HOURS) * TAU;
    fleck(x + Math.cos(a) * (DIAL.radius - 3.4), y + Math.sin(a) * (DIAL.radius - 3.4), mark);
  }
  const turn = NOON + (ready ? 0 : clock.wound * TAU);
  hand(x, y, NOON, DIAL.radius * 0.42, ready ? BRASS[0] : IRON[0]);
  hand(x, y, turn, DIAL.radius * 0.68, ready ? BRASS[0] : BRASS[4]);
  disc(x, y, 1, BRASS[ready ? 1 : 3], 1);
}

function progress(clock: Clock, y: number): void {
  const share = clockReady(clock) ? hourLeft(clock) : clock.wound;
  const steps = Math.round(share * 60);
  for (let i = 0; i < steps; i++) {
    const a = NOON + (i / 60) * TAU;
    const c = clockReady(clock) ? WHITE : BRASS[4];
    fleck(clock.x + Math.cos(a) * (DIAL.radius - 0.7), y + Math.sin(a) * (DIAL.radius - 0.7), c);
  }
}

export function drawClock(clock: Clock, t: number): void {
  const { x } = clock;
  const y = GROUND - DIAL.up;
  const ready = clockReady(clock);
  const shiver = ringShare(clock) > 0 ? Math.sin(t * 90) * 1.4 * ringShare(clock) : 0;
  post(x, y + DIAL.radius - 1);
  const pace = ready ? 5 : 1.2;
  const look = { ramp: BRASS, ink: INK, teeth: 8 };
  drawGear(x - 7, y + DIAL.radius + 6, 4, t * pace, look);
  drawGear(x + 7, y + DIAL.radius + 7, 3.4, -t * pace * 1.2, look);
  face({ ...clock, x: x + shiver }, y, t);
  progress({ ...clock, x: x + shiver }, y);
  polygon(
    [
      [x - 3 + shiver, y - DIAL.radius - 0.5],
      [x + shiver, y - DIAL.radius - 6],
      [x + 3 + shiver, y - DIAL.radius - 0.5],
    ],
    BRASS[3],
  );
  if (ready) {
    const beat = 0.5 + 0.5 * Math.sin(t * 10);
    glow(x, y, 30 + beat * 8, BRASS[4], 0.55 + 0.2 * beat);
    sparkle(x, y - DIAL.radius - 6, 3 + beat * 2, WHITE, BRASS[4], 0.4);
    return;
  }
  glow(x, y, 16, BRASS[3], 0.1 + 0.25 * clock.wound + 0.6 * ringShare(clock));
}
