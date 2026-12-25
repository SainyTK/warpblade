import { doAt, formRamp, heldDirection, own, pressLag, strike } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { FrameSpec, MotionSpec, MoveCue, MoveDef, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { BEAT } from "../shared/beat";
import { glint } from "../shared/glint";

export interface FinaleState {
  dashFrom: number;
  echoes: number;
  lost: number;
}

export const freshFinale = (): FinaleState => ({ dashFrom: 0, echoes: 0, lost: 0 });

const DASHES = 5;
const FIRST = 0.16;
const EVERY = 0.26;
const DASH = 0.12;
const GLINT = 0.17;
const ECHO = 0.255;
const SPEED = 520;
const CHEST = 18;
const BAND = [36, 2] as const;
const POWER = 2.6;
const END = FIRST + DASHES * EVERY;

const dashAt = (i: number): number => FIRST + i * EVERY;

function lineBox(from: number): [number, number, number, number] {
  return [Math.min(from, hero.x) - 6, hero.y - BAND[0], Math.max(from, hero.x) + 6, hero.y - BAND[1]];
}

function cutLine(from: number, echo: boolean): void {
  strike(
    lineBox(from),
    { power: POWER, breaks: 1, push: 30, weight: echo ? "crush" : "heavy" },
    { kind: "burst", move: "finale", fromX: from },
  );
  const ramp = formRamp();
  const y = hero.y - CHEST;
  vfx({ kind: "line", x: from, y, toX: hero.x, toY: y, width: echo ? 10 : 7, ramp, life: 0.24 });
  if (echo) {
    const mid = (from + hero.x) / 2;
    vfx({ kind: "book", book: "cross", x: mid, y, ramp, size: 60, life: 0.24, angle: 45 });
    sfx.chime(6);
  }
}

function beginDash(i: number): void {
  hero.face = heldDirection() || (i === 0 ? hero.face : -hero.face);
  own<FinaleState>().dashFrom = hero.x;
}

function endDash(): void {
  cutLine(own<FinaleState>().dashFrom, false);
  sfx.swing(1.2);
}

function echoDash(i: number): void {
  const state = own<FinaleState>();
  if ((state.echoes & (1 << i)) !== 0) {
    cutLine(state.dashFrom, true);
  }
}

function open(): void {
  const ramp = formRamp();
  vfx({ kind: "hush", life: END, amount: 0.7 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - CHEST, life: 0.3, color: ramp[1] });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.4 });
  Object.assign(own<FinaleState>(), { echoes: 0, lost: 0 });
  sfx.ultimate(4);
}

function close(): void {
  const ramp = formRamp();
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: 120, life: 0.4, bend: 1 });
  vfx({ kind: "impactFrame", life: 0.06 });
  shake(0.3, 4);
  sfx.boom();
}

const dashOf = (run: MoveRun): number => Math.floor((run.t - pressLag() - FIRST) / EVERY);

function onGlint(run: MoveRun, i: number): boolean {
  const off = run.t - pressLag() - dashAt(i) - GLINT;
  return i >= 0 && i < DASHES && off >= -BEAT.early && off <= BEAT.late;
}

export const finaleOpen = (run: MoveRun | null): boolean => run?.id === "finale" && onGlint(run, dashOf(run));

export function finaleBeat(run: MoveRun): void {
  const i = dashOf(run);
  if (i < 0 || i >= DASHES) {
    return;
  }
  const state = own<FinaleState>();
  const bit = 1 << i;
  if (onGlint(run, i) && (state.lost & bit) === 0) {
    state.echoes |= bit;
    sfx.chime(i + 1);
    return;
  }
  state.lost |= bit;
  state.echoes &= ~bit;
}

const dashCues = (i: number): MoveCue[] => [
  doAt(dashAt(i) - 0.01, () => beginDash(i)),
  doAt(dashAt(i) + DASH, endDash),
  doAt(dashAt(i) + GLINT, () => glint(4, CHEST + 6)),
  doAt(dashAt(i) + ECHO, () => echoDash(i)),
];

const dashMotion = (i: number): MotionSpec => ({ at: dashAt(i), until: dashAt(i) + DASH, vx: SPEED });

const dashFrames = (i: number): FrameSpec[] => [
  { at: dashAt(i), frame: "finaleDash", squash: [1.3, 0.82] },
  { at: dashAt(i) + DASH, frame: "finaleA", squash: [0.96, 1.04] },
];

const EACH = Array.from({ length: DASHES }, (_, i) => i);

export const FINALE: MoveDef = {
  name: "Crimson Finale",
  button: "burst",
  time: END + 0.2,
  cancel: END + 0.12,
  gravity: 0,
  turns: false,
  always: true,
  through: true,
  safe: [0, END + 0.2],
  frames: [{ at: 0, frame: "finaleA", squash: [0.9, 1.1] }, ...EACH.flatMap(dashFrames)],
  motion: EACH.map(dashMotion),
  cues: [doAt(0.02, open), ...EACH.flatMap(dashCues), doAt(END, close)],
};
