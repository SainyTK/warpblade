import { bookAt, doAt, dustAt, slashAt } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveDef } from "../../../types/moves";
import { aegisMove } from "../shared/aegis";
import { judgementMove } from "../shared/judgement";
import { airMoves, CHARGE_MOVES, executeMove, guardMoves, JUDGEMENT_GATHER } from "../shared/moves";
import { throwShield } from "./shieldThrow";

const STRING: Readonly<Record<string, MoveDef>> = {
  cut1: {
    name: "Rim cut",
    button: "light",
    time: 0.32,
    link: 0.17,
    frames: [
      { at: 0, frame: "cut1a", squash: [0.95, 1.05] },
      { at: 0.05, frame: "cut1b", squash: [1.12, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.1, vx: 90, settle: true }],
    hits: [{ at: 0.06, until: 0.1, box: [-2, -38, 34, 0], power: 0.9, push: 35 }],
    cues: [slashAt(0.045, { radius: 28, from: 125, to: -35, width: 12, up: 22 })],
  },
  cut2: {
    name: "Low thrust",
    button: "light",
    time: 0.34,
    link: 0.18,
    frames: [
      { at: 0, frame: "cut2a", squash: [0.94, 1.04] },
      { at: 0.06, frame: "cut2b", squash: [1.18, 0.9] },
    ],
    motion: [{ at: 0.04, until: 0.12, vx: 140, settle: true }],
    hits: [{ at: 0.07, until: 0.11, box: [0, -24, 42, 2], power: 0.95, push: 40 }],
    cues: [bookAt(0.06, { book: "thrust", ahead: 28, up: 10, size: 44, life: 0.13 })],
  },
  cut3: {
    name: "Open cut",
    button: "light",
    time: 0.5,
    link: 0.3,
    cancel: 0.3,
    frames: [
      { at: 0, frame: "cut3a", squash: [0.92, 1.06] },
      { at: 0.12, frame: "cut3b", squash: [1.08, 0.94] },
    ],
    motion: [{ at: 0.08, until: 0.18, vx: 150, settle: true }],
    hits: [{ at: 0.13, until: 0.19, box: [-6, -58, 40, 2], power: 1.45, push: 90 }],
    cues: [slashAt(0.11, { radius: 40, from: -70, to: 125, width: 18, life: 0.2 }), dustAt(0.12, 4)],
  },
};

const BARE: Readonly<Record<string, MoveDef>> = {
  bare1: {
    name: "Bare cut",
    button: "light",
    time: 0.32,
    link: 0.17,
    frames: [
      { at: 0, frame: "bareCutA", squash: [0.95, 1.05] },
      { at: 0.05, frame: "bareCutB", squash: [1.12, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.1, vx: 110, settle: true }],
    hits: [{ at: 0.06, until: 0.1, box: [-2, -38, 36, 0], power: 0.9, push: 35 }],
    cues: [slashAt(0.045, { radius: 30, from: 130, to: -50, width: 12 })],
  },
  bare2: {
    name: "Backhand",
    button: "light",
    time: 0.34,
    link: 0.19,
    frames: [
      { at: 0, frame: "bareCutB", squash: [0.96, 1.04] },
      { at: 0.06, frame: "bareCutA", squash: [1.1, 0.94] },
    ],
    motion: [{ at: 0.02, until: 0.1, vx: 110, settle: true }],
    hits: [{ at: 0.07, until: 0.11, box: [-4, -44, 34, 0], power: 0.95, push: 45 }],
    cues: [slashAt(0.055, { radius: 32, from: -50, to: 140, width: 12 })],
  },
  punch: {
    name: "Gauntlet",
    button: "heavy",
    time: 0.4,
    cancel: 0.28,
    frames: [
      { at: 0, frame: "punchA", squash: [0.92, 1.06] },
      { at: 0.11, frame: "punchB", squash: [1.2, 0.88] },
    ],
    motion: [{ at: 0.1, until: 0.16, vx: 160, settle: true }],
    hits: [{ at: 0.12, until: 0.16, box: [0, -38, 28, -8], power: 1.2, breaks: 1, push: 160 }],
    cues: [bookAt(0.12, { book: "burst", ahead: 24, up: 24, size: 26, life: 0.12 })],
  },
};

const HEAVY: Readonly<Record<string, MoveDef>> = {
  bash: {
    name: "Shield bash",
    button: "heavy",
    time: 0.46,
    cancel: 0.32,
    frames: [
      { at: 0, frame: "bashA", squash: [0.92, 1.06] },
      { at: 0.13, frame: "bashB", squash: [1.22, 0.86] },
    ],
    motion: [{ at: 0.12, until: 0.2, vx: 200, settle: true }],
    hits: [{ at: 0.15, until: 0.2, box: [0, -42, 32, 2], power: 1.7, breaks: 1, push: 260 }],
    cues: [bookAt(0.15, { book: "burstHeavy", ahead: 22, size: 36, life: 0.16 }), dustAt(0.15, 5)],
  },
  ...JUDGEMENT_GATHER,
  judgement: judgementMove(),
};

const SKILL: Readonly<Record<string, MoveDef>> = {
  throw: {
    name: "Shield Throw",
    button: "skill",
    energy: 40,
    time: 0.36,
    cancel: 0.22,
    frames: [
      { at: 0, frame: "throwA", squash: [0.94, 1.06] },
      { at: 0.1, frame: "throwB", squash: [1.16, 0.9] },
    ],
    cues: [
      doAt(0.11, () => {
        throwShield(hero.face);
      }),
    ],
  },
  aegis: aegisMove(false),
};

export const SHIELD_KNIGHT_MOVES: Readonly<Record<string, MoveDef>> = {
  ...STRING,
  ...BARE,
  ...HEAVY,
  ...SKILL,
  ...guardMoves("shieldTurn"),
  ...CHARGE_MOVES,
  ...airMoves("judgeB"),
  execute: executeMove,
};
