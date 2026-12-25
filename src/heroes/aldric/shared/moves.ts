import { bookAt, doAt, dustAt, finishExecution, ghostAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { GUARD } from "./guard";
import { gatherMove } from "./judgement";

const HELD = 60;

export const guardMoves = (turnFrame: string): Readonly<Record<string, MoveDef>> => ({
  [GUARD]: {
    name: "Shield",
    button: "core",
    time: HELD,
    cancel: 0.06,
    link: HELD,
    steer: 1,
    turns: false,
    always: true,
    frames: [{ at: 0, frame: "shieldUp", squash: [1.1, 0.92] }],
  },
  turn: {
    name: "Shield",
    button: "core",
    time: 0.14,
    cancel: 0.14,
    turns: false,
    always: true,
    frames: [{ at: 0, frame: turnFrame, squash: [0.94, 1.04] }],
    cues: [dustAt(0, 3)],
  },
  counter: {
    name: "Perfect guard",
    button: "core",
    time: 0.32,
    cancel: 0.16,
    link: 0.16,
    turns: false,
    always: true,
    safe: [0, 0.24],
    frames: [{ at: 0, frame: "counter", squash: [1.24, 0.84] }],
    hits: [{ at: 0.02, until: 0.08, box: [0, -42, 30, 2], power: 1.2, breaks: 0, push: 200 }],
    cues: [bookAt(0.01, { book: "burstHeavy", ahead: 16, size: 40, life: 0.14 }), dustAt(0.02, 5)],
  },
});

export const CHARGE_MOVES: Readonly<Record<string, MoveDef>> = {
  charge: {
    name: "Shield charge",
    button: "evade",
    time: 0.32,
    cancel: 0.26,
    through: true,
    always: true,
    frames: [{ at: 0, frame: "evade", squash: [1.18, 0.88] }],
    motion: [{ at: 0, until: 0.22, vx: 410 }],
    cues: [dustAt(0, 4), dustAt(0.1, 3), ...ghostAt(0.04, 0.12)],
  },
  chargeLong: {
    name: "Shield charge",
    button: "evade",
    time: 0.42,
    cancel: 0.36,
    through: true,
    always: true,
    frames: [{ at: 0, frame: "evade", squash: [1.18, 0.88] }],
    motion: [{ at: 0, until: 0.32, vx: 420 }],
    cues: [dustAt(0, 4), dustAt(0.12, 3), dustAt(0.24, 3), ...ghostAt(0.04, 0.14, 0.24)],
  },
  slam: {
    name: "Slam",
    button: "evade",
    time: 0.34,
    cancel: 0.2,
    turns: false,
    always: true,
    frames: [{ at: 0, frame: "slam", squash: [1.22, 0.84] }],
    cues: [dustAt(0, 6, 14)],
  },
};

/** the air string; `rise` is the wind-up of the second air blow */
export const airMoves = (rise: string): Readonly<Record<string, MoveDef>> => ({
  air1: {
    name: "Air cut",
    button: "light",
    time: 0.32,
    link: 0.17,
    gravity: 0.25,
    steer: 0.6,
    lands: true,
    frames: [
      { at: 0, frame: "airA", squash: [0.95, 1.05] },
      { at: 0.05, frame: "airB", squash: [1.1, 0.94] },
    ],
    motion: [{ at: 0, until: 0.06, vy: -60 }],
    hits: [{ at: 0.06, until: 0.11, box: [-6, -38, 36, 8], power: 0.95, push: 40 }],
    cues: [slashAt(0.045, { radius: 30, from: 130, to: -60, width: 13 })],
  },
  air2: {
    name: "Air cleave",
    button: "light",
    time: 0.4,
    link: 0.24,
    gravity: 0.25,
    steer: 0.6,
    lands: true,
    frames: [
      { at: 0, frame: rise, squash: [0.92, 1.08] },
      { at: 0.07, frame: "airB", squash: [1.14, 0.9] },
    ],
    motion: [{ at: 0, until: 0.08, vy: -90 }],
    hits: [{ at: 0.08, until: 0.14, box: [-10, -44, 38, 12], power: 1.3, push: 70 }],
    cues: [slashAt(0.06, { radius: 36, from: 160, to: -90, width: 16 })],
  },
  plunge: {
    name: "Plunge",
    button: "heavy",
    needs: "air",
    time: 1.4,
    cancel: 1.4,
    lands: true,
    frames: [
      { at: 0, frame: "plungeA", squash: [0.94, 1.06] },
      { at: 0.12, frame: "plungeB", squash: [0.86, 1.16] },
    ],
    motion: [
      { at: 0, until: 0.1, vx: 0, vy: -50 },
      { at: 0.12, until: 1.4, vx: 20, vy: 450 },
    ],
    armor: [0.12, 1.4],
    hits: [{ at: 0.12, until: 1.4, box: [-14, -22, 20, 14], power: 1.6, breaks: 1, spike: true }],
    cues: ghostAt(0.14, 0.2, 0.26),
  },
});

export const executeMove: MoveDef = {
  name: "Execution",
  button: "heavy",
  kind: "execute",
  time: 0.62,
  cancel: 0.48,
  gravity: 0,
  turns: false,
  always: true,
  frames: [
    { at: 0, frame: "executeA", squash: [0.9, 1.12] },
    { at: 0.26, frame: "executeB", squash: [1.3, 0.78] },
  ],
  motion: [
    { at: 0, until: 0.12, vy: -200, settle: true },
    { at: 0.18, until: 0.26, vx: 90, vy: 420 },
  ],
  cues: [
    ...ghostAt(0.04, 0.12, 0.2),
    slashAt(0.24, { radius: 50, from: 100, to: -90, width: 26, life: 0.26 }),
    doAt(0.28, finishExecution),
    bookAt(0.28, { book: "pillar", ahead: 18, up: 30, size: 64, life: 0.3 }),
    dustAt(0.28, 10, 14),
  ],
};

export const JUDGEMENT_GATHER: Readonly<Record<string, MoveDef>> = { gather: gatherMove };
