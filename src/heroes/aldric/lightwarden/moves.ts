import { bookAt, doAt, dustAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { aegisMove } from "../shared/aegis";
import { judgementMove } from "../shared/judgement";
import { airMoves, CHARGE_MOVES, executeMove, guardMoves, JUDGEMENT_GATHER } from "../shared/moves";
import { plantBulwark } from "./bulwark";
import { dawnWave } from "./dawnWave";

export interface LightwardenCalls {
  judged(spent: number): void;
  dawnFell(): void;
}

const STRING: Readonly<Record<string, MoveDef>> = {
  cut1: {
    name: "Cut of light",
    button: "light",
    time: 0.32,
    link: 0.17,
    frames: [
      { at: 0, frame: "cut1a", squash: [0.95, 1.05] },
      { at: 0.05, frame: "cut1b", squash: [1.12, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.1, vx: 80, settle: true }],
    hits: [{ at: 0.06, until: 0.1, box: [-2, -40, 34, 0], power: 0.9, push: 35 }],
    cues: [slashAt(0.045, { radius: 30, from: 100, to: -30, width: 10, squash: 0.7 })],
  },
  cut2: {
    name: "Cut of light",
    button: "light",
    time: 0.34,
    link: 0.18,
    frames: [
      { at: 0, frame: "cut2a", squash: [0.94, 1.04] },
      { at: 0.06, frame: "cut2b", squash: [1.18, 0.9] },
    ],
    motion: [{ at: 0.04, until: 0.12, vx: 120, settle: true }],
    hits: [{ at: 0.07, until: 0.11, box: [0, -30, 42, 2], power: 0.95, push: 40 }],
    cues: [bookAt(0.06, { book: "beam", ahead: 26, up: 16, size: 40, stretch: 0.25, life: 0.12 })],
  },
  cut3: {
    name: "Sunrise cut",
    button: "light",
    time: 0.5,
    link: 0.3,
    cancel: 0.3,
    frames: [
      { at: 0, frame: "cut3a", squash: [0.92, 1.06] },
      { at: 0.12, frame: "cut3b", squash: [1.08, 0.94] },
    ],
    motion: [{ at: 0.08, until: 0.18, vx: 120, settle: true }],
    hits: [{ at: 0.13, until: 0.19, box: [-6, -60, 40, 2], power: 1.45, push: 90 }],
    cues: [
      slashAt(0.11, { radius: 42, from: -80, to: 110, width: 14, life: 0.22 }),
      doAt(0.13, dawnWave),
      dustAt(0.12, 4),
    ],
  },
  bash: {
    name: "Tower bash",
    button: "heavy",
    time: 0.48,
    cancel: 0.34,
    frames: [
      { at: 0, frame: "bashA", squash: [0.92, 1.06] },
      { at: 0.14, frame: "bashB", squash: [1.22, 0.86] },
    ],
    motion: [{ at: 0.12, until: 0.2, vx: 170, settle: true }],
    hits: [{ at: 0.15, until: 0.21, box: [0, -50, 34, 2], power: 1.8, breaks: 1, push: 240 }],
    cues: [bookAt(0.15, { book: "burstHeavy", ahead: 22, size: 40, life: 0.16 }), dustAt(0.15, 6)],
  },
};

export const lightwardenMoves = (calls: LightwardenCalls): Readonly<Record<string, MoveDef>> => ({
  ...STRING,
  ...JUDGEMENT_GATHER,
  judgement: judgementMove((run) => calls.judged(run.n)),
  bulwark: {
    name: "Sunlit Bulwark",
    button: "skill",
    energy: 40,
    time: 0.5,
    cancel: 0.34,
    always: true,
    frames: [
      { at: 0, frame: "bulwarkA", squash: [0.9, 1.1] },
      { at: 0.16, frame: "bulwarkB", squash: [1.22, 0.84] },
    ],
    cues: [doAt(0.17, plantBulwark), dustAt(0.17, 8, 20)],
  },
  aegis: aegisMove(true, calls.dawnFell),
  ...guardMoves("turn"),
  ...CHARGE_MOVES,
  ...airMoves("judgeB"),
  execute: executeMove,
});
