import { bookAt, doAt, dustAt, ghostAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { type DrawSpec, drawMoves } from "../shared/drawMoves";
import { executeMove } from "../shared/execute";
import { beginStillness, landCuts } from "../shared/stillness";
import { moonCut, moonRing, sheatheClick } from "./cut";
import { sheatheWounds } from "./sheathe";

export const QUICKDRAW_DRAW: DrawSpec = {
  glint: { at: 0.5, span: 0.18 },
  slide: 0.3,
  perfect: { reach: 140, power: 6, breaks: 2 },
  hasty: { reach: 60, power: 2 },
  tired: { reach: 100, power: 3, breaks: 1 },
  cut: moonCut,
};

function sheatheMove(time: number, click: number): MoveDef {
  return {
    name: "Sheathe",
    button: "heavy",
    time,
    frames: [
      { at: 0, frame: "sheathe", squash: [0.97, 1.03] },
      { at: click, frame: "click", squash: [1.04, 0.97] },
    ],
    cues: [doAt(click, sheatheWounds)],
  };
}

/** the hilt and the scabbard, a quick overhead cut, and the sheathe that sets every wound off */
export const QUICKDRAW_BLADE: Readonly<Record<string, MoveDef>> = {
  tap1: {
    name: "Scabbard blow",
    button: "light",
    time: 0.3,
    link: 0.15,
    cancel: 0.15,
    frames: [
      { at: 0, frame: "tap1a", squash: [0.95, 1.05] },
      { at: 0.03, frame: "tap1b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.08, vx: 120, settle: true }],
    hits: [{ at: 0.04, until: 0.08, box: [-2, -34, 32, -4], power: 0.45, push: 110 }],
    cues: [bookAt(0.035, { book: "thrust", ahead: 22, size: 26, life: 0.1 })],
  },
  tap2: {
    name: "Scabbard sweep",
    button: "light",
    time: 0.36,
    link: 0.2,
    cancel: 0.2,
    frames: [
      { at: 0, frame: "tap2a", squash: [0.95, 1.05] },
      { at: 0.05, frame: "tap2b", squash: [1.12, 0.93] },
    ],
    motion: [{ at: 0.03, until: 0.1, vx: 140, settle: true }],
    hits: [{ at: 0.06, until: 0.1, box: [-4, -44, 34, 0], power: 0.55, push: 170 }],
    cues: [slashAt(0.05, { radius: 26, from: -50, to: 95, width: 8, life: 0.1 })],
  },
  chop: {
    name: "Overhead cut",
    button: "heavy",
    time: 0.44,
    cancel: 0.3,
    frames: [
      { at: 0, frame: "chopA", squash: [0.92, 1.08] },
      { at: 0.16, frame: "chopB", squash: [1.16, 0.88] },
    ],
    motion: [{ at: 0.12, until: 0.2, vx: 140, settle: true }],
    hits: [{ at: 0.17, until: 0.21, box: [-4, -46, 38, 4], power: 2, breaks: 1, push: 70 }],
    cues: [slashAt(0.14, { radius: 36, from: 110, to: -70, width: 15 }), dustAt(0.17, 3, 14)],
  },
  sheathe: sheatheMove(0.42, 0.3),
  quickSheathe: sheatheMove(0.26, 0.16),
};

export const QUICKDRAW_CORE: Readonly<Record<string, MoveDef>> = {
  flow: {
    name: "Flowing Step",
    button: "core",
    time: 0.34,
    cancel: 0.24,
    gravity: 0,
    through: true,
    always: true,
    frames: [{ at: 0, frame: "flow", squash: [1.18, 0.88] }],
    motion: [{ at: 0, until: 0.2, vx: 350 }],
    cues: [...ghostAt(0, 0.06, 0.12, 0.18), dustAt(0, 3)],
  },
  evade: {
    name: "Low slide",
    button: "evade",
    time: 0.28,
    cancel: 0.2,
    gravity: 0,
    always: true,
    safe: [0, 0.2],
    frames: [{ at: 0, frame: "evade", squash: [1.2, 0.86] }],
    motion: [{ at: 0, until: 0.18, vx: 330 }],
    cues: [dustAt(0, 4), ...ghostAt(0.04, 0.12)],
  },
  ring: {
    name: "Moon Ring",
    button: "skill",
    energy: 40,
    time: 0.5,
    cancel: 0.34,
    frames: [
      { at: 0, frame: "ringA", squash: [0.92, 1.06] },
      { at: 0.12, frame: "ringB", squash: [1.16, 0.9] },
    ],
    hits: [{ at: 0.13, until: 0.2, box: [-64, -46, 64, 4], power: 2.4, breaks: 1, push: 90, around: true }],
    cues: [
      slashAt(0.11, { radius: 58, from: 200, to: -160, width: 15, squash: 0.42, life: 0.28 }),
      doAt(0.13, moonRing),
    ],
  },
  stillness: {
    name: "Stillness",
    button: "burst",
    time: 0.4,
    cancel: 0.25,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 0.4],
    frames: [{ at: 0, frame: "stillA", squash: [0.96, 1.04] }],
    cues: [doAt(0, () => beginStillness())],
  },
  stillCut: {
    name: "Stillness",
    button: "burst",
    time: 0.22,
    cancel: 0.06,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 0.22],
    frames: [{ at: 0, frame: "stillCut", squash: [1.25, 0.85] }],
  },
  stillEnd: {
    name: "Stillness",
    button: "burst",
    time: 0.62,
    cancel: 0.5,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 0.62],
    frames: [
      { at: 0, frame: "sheathe", squash: [0.97, 1.03] },
      { at: 0.3, frame: "click", squash: [1.05, 0.96] },
    ],
    cues: [doAt(0.3, sheatheClick), doAt(0.3, () => landCuts())],
  },
  execute: executeMove(() => moonCut("perfect", 60), sheatheClick),
};

export const QUICKDRAW_MOVES: Readonly<Record<string, MoveDef>> = {
  ...drawMoves(QUICKDRAW_DRAW),
  ...QUICKDRAW_BLADE,
  ...QUICKDRAW_CORE,
};
