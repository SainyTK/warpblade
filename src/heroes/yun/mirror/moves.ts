import { bookAt, doAt, dustAt, ghostAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { SWORD_HAND_MOVES } from "../shared/sageMoves";
import { greatUltimateCues } from "./greatUltimate";
import { BLACK } from "./look";
import { pullBehind, pushBehind, stepPush } from "./yinYang";

export const PUSHES: ReadonlySet<string> = new Set(["push1", "push2", "push3", "airPush", "sunder"]);
export const PULLS: ReadonlySet<string> = new Set(["pull", "gather", "airPull"]);

export const MIRROR_MOVES: Readonly<Record<string, MoveDef>> = {
  push1: {
    name: "White palm",
    button: "light",
    time: 0.32,
    link: 0.17,
    frames: [
      { at: 0, frame: "whiteA", squash: [0.95, 1.05] },
      { at: 0.05, frame: "whiteB", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.09, vx: 90, settle: true }],
    hits: [{ at: 0.06, until: 0.1, box: [-2, -38, 40, 4], power: 0.9, push: 260 }],
    cues: [slashAt(0.045, { radius: 30, from: 30, to: -30, width: 12, squash: 0.35 }), doAt(0.06, pushBehind)],
  },
  push2: {
    name: "White wheel",
    button: "light",
    time: 0.36,
    link: 0.2,
    frames: [
      { at: 0, frame: "wheelA", squash: [0.94, 1.05] },
      { at: 0.06, frame: "wheelB", squash: [1.12, 0.92] },
    ],
    hits: [{ at: 0.07, until: 0.13, box: [-36, -38, 36, 4], power: 0.95, push: 220, around: true }],
    cues: [slashAt(0.05, { radius: 34, from: 200, to: -160, width: 12, squash: 0.4 })],
  },
  push3: {
    name: "White tide",
    button: "light",
    time: 0.48,
    link: 0.3,
    frames: [
      { at: 0, frame: "tideA", squash: [0.9, 1.07] },
      { at: 0.12, frame: "tideB", squash: [1.2, 0.88] },
    ],
    motion: [{ at: 0.1, until: 0.2, vx: 200, settle: true }],
    hits: [{ at: 0.13, until: 0.18, box: [0, -42, 62, 4], power: 1.3, push: 340 }],
    cues: [bookAt(0.12, { book: "thrust", ahead: 36, size: 64, life: 0.16 }), dustAt(0.13), doAt(0.13, pushBehind)],
  },
  pull: {
    name: "Black hook",
    button: "heavy",
    time: 0.52,
    cancel: 0.34,
    frames: [
      { at: 0, frame: "blackA", squash: [0.92, 1.07] },
      { at: 0.18, frame: "blackB", squash: [1.16, 0.9] },
    ],
    hits: [{ at: 0.19, until: 0.24, box: [-6, -80, 96, 6], power: 1.6, breaks: 1, pull: 18 }],
    cues: [
      slashAt(0.16, { radius: 60, from: -20, to: 160, width: 14, squash: 0.5, ramp: BLACK }),
      doAt(0.19, pullBehind),
    ],
  },
  gather: {
    name: "Black return",
    button: "heavy",
    time: 0.5,
    cancel: 0.32,
    frames: [
      { at: 0, frame: "gatherA", squash: [0.92, 1.07] },
      { at: 0.16, frame: "gatherB", squash: [1.14, 0.9] },
    ],
    hits: [{ at: 0.17, until: 0.22, box: [-96, -80, 96, 6], power: 1.4, breaks: 1, pull: 16 }],
    cues: [
      slashAt(0.14, { radius: 70, from: 180, to: -180, width: 12, squash: 0.3, ramp: BLACK }),
      doAt(0.17, pullBehind),
    ],
  },
  sunder: {
    name: "Yin and yang",
    button: "heavy",
    time: 0.66,
    cancel: 0.44,
    armor: [0.06, 0.26],
    frames: [
      { at: 0, frame: "sunderA", squash: [0.9, 1.1] },
      { at: 0.22, frame: "sunderB", squash: [1.24, 0.82] },
    ],
    motion: [{ at: 0.18, until: 0.28, vx: 160, settle: true }],
    hits: [{ at: 0.23, until: 0.28, box: [-10, -50, 50, 6], power: 3.4, breaks: 2, push: 140, weight: "crush" }],
    cues: [
      slashAt(0.19, { radius: 46, from: 160, to: -60, width: 20 }),
      slashAt(0.21, { radius: 46, from: -60, to: 160, width: 16, ramp: BLACK }),
      dustAt(0.23, 8, 22),
    ],
  },
  airPush: {
    name: "White fall",
    button: "light",
    time: 0.32,
    link: 0.17,
    gravity: 0.3,
    steer: 0.5,
    lands: true,
    frames: [{ at: 0, frame: "airWhite", squash: [1.1, 0.94] }],
    hits: [{ at: 0.06, until: 0.11, box: [-4, -30, 40, 22], power: 0.9, push: 200, spike: true }],
    cues: [slashAt(0.045, { radius: 30, from: 40, to: -70, width: 12 })],
  },
  airPull: {
    name: "Black hook",
    button: "heavy",
    time: 0.46,
    cancel: 0.3,
    gravity: 0.3,
    lands: true,
    frames: [{ at: 0, frame: "airBlack", squash: [1.1, 0.94] }],
    hits: [{ at: 0.15, until: 0.2, box: [-6, -70, 90, 40], power: 1.3, breaks: 1, pull: 14 }],
    cues: [slashAt(0.12, { radius: 56, from: -40, to: 150, width: 13, squash: 0.6, ramp: BLACK })],
  },
  redirect: {
    name: "Redirect",
    button: "core",
    time: 0.5,
    cancel: 0.5,
    always: true,
    frames: [{ at: 0, frame: "redirect", squash: [1.1, 0.92] }],
  },
  turn: {
    name: "Redirect",
    button: "core",
    time: 0.34,
    cancel: 0.2,
    turns: false,
    always: true,
    safe: [0, 0.3],
    frames: [{ at: 0, frame: "turnBlow", squash: [1.2, 0.86] }],
  },
  evade: {
    name: "Half-circle step",
    button: "evade",
    time: 0.3,
    cancel: 0.22,
    gravity: 0.3,
    always: true,
    through: true,
    safe: [0, 0.24],
    frames: [{ at: 0, frame: "halfStep", squash: [1.16, 0.88], ghost: true }],
    motion: [
      { at: 0, until: 0.12, vx: 380, vy: -150 },
      { at: 0.12, until: 0.24, vx: 380, vy: 150 },
    ],
    cues: [...ghostAt(0, 0.06, 0.12, 0.18), doAt(0.1, stepPush)],
  },
  stillWater: {
    name: "Still Water",
    button: "skill",
    energy: 40,
    time: 0.5,
    cancel: 0.3,
    always: true,
    frames: [{ at: 0, frame: "stillWater", squash: [1.1, 0.92] }],
  },
  burst: {
    name: "Great Ultimate",
    button: "burst",
    time: 1.5,
    cancel: 1.4,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 1.5],
    frames: [
      { at: 0, frame: "burstA", squash: [0.9, 1.12] },
      { at: 1.2, frame: "burstB", squash: [1.2, 0.86] },
    ],
    cues: greatUltimateCues(),
  },
  execute: SWORD_HAND_MOVES.execute,
};
