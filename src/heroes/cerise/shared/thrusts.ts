import { bookAt, slashAt } from "../../../combat";
import type { MoveCue, MoveDef } from "../../../types/moves";
import { BEAT, withGlint } from "./beat";
import { glintAt } from "./glint";

export interface ThrustStep {
  key: string;
  name: string;
  wind: string;
  strike: string;
  glint: number;
  reach: number;
  up: number;
  tilt?: number;
  power: number;
  push: number;
  turn?: boolean;
}

type Kind = "plain" | "on" | "off";

const BLOW: Readonly<Record<Kind, number>> = { plain: 0.06, on: 0.045, off: 0.085 };
const REACH: Readonly<Record<Kind, number>> = { plain: 1, on: 1.5, off: 0.35 };
const POWER: Readonly<Record<Kind, number>> = { plain: 1.1, on: 1.45, off: 0.4 };
const STEP_SPEED: Readonly<Record<Kind, number>> = { plain: 110, on: 180, off: 30 };
const SQUASH: Readonly<Record<Kind, readonly [number, number]>> = {
  plain: [1.14, 0.92],
  on: [1.24, 0.86],
  off: [1.03, 0.98],
};
const HALF_HEIGHT = 9;
const FREE_AFTER = 0.04;
const TAIL = 0.05;
const OFF_DROOP = 7;

export const FLAIL = "flail";

export const onBeatId = (step: ThrustStep): string => `${step.key}On`;

function thrustLook(step: ThrustStep, kind: Kind, hit: number, reach: number): MoveCue[] {
  if (step.turn) {
    const width = kind === "on" ? 15 : kind === "off" ? 7 : 11;
    return [slashAt(hit - 0.015, { radius: reach, from: 200, to: -20, width, squash: 0.42, life: 0.16 })];
  }
  const size = reach * (kind === "on" ? 1.35 : 1.05);
  return [
    bookAt(hit - 0.01, {
      book: "thrust",
      ahead: reach * 0.55,
      up: step.up,
      angle: step.tilt ?? 0,
      size,
      stretch: kind === "on" ? 1.6 : 1.1,
      life: kind === "on" ? 0.13 : 0.1,
    }),
  ];
}

function thrust(step: ThrustStep, kind: Kind): MoveDef {
  const hit = BLOW[kind];
  const reach = step.reach * REACH[kind];
  const lift = Math.tan(((step.tilt ?? 0) * Math.PI) / 180) * reach;
  const glint = hit + step.glint;
  const back = step.turn ? -reach : -2;
  return withGlint(
    {
      name: kind === "off" ? "Clumsy thrust" : step.name,
      button: "light",
      time: glint + BEAT.late + TAIL,
      link: hit + FREE_AFTER,
      cancel: hit + FREE_AFTER,
      frames: [
        { at: 0, frame: step.wind, squash: [0.94, 1.06] },
        {
          at: hit - 0.025,
          frame: kind === "off" ? FLAIL : step.strike,
          squash: SQUASH[kind],
          angle: kind === "off" ? OFF_DROOP : undefined,
        },
      ],
      motion: [{ at: 0.01, until: hit + 0.03, vx: STEP_SPEED[kind], settle: true }],
      hits: [
        {
          at: hit,
          until: hit + 0.03,
          box: [back, -step.up - HALF_HEIGHT - Math.max(0, lift), reach, -step.up + HALF_HEIGHT - Math.min(0, lift)],
          power: step.power * POWER[kind],
          push: kind === "off" ? 8 : step.push,
          around: step.turn,
        },
      ],
      cues: [...thrustLook(step, kind, hit, reach), glintAt(glint, reach, step.up + lift)],
    },
    glint,
  );
}

export function thrustMoves(steps: readonly ThrustStep[]): Record<string, MoveDef> {
  const moves: Record<string, MoveDef> = {};
  for (const step of steps) {
    moves[step.key] = thrust(step, "plain");
    moves[onBeatId(step)] = thrust(step, "on");
  }
  moves[FLAIL] = thrust(steps[0], "off");
  return moves;
}
