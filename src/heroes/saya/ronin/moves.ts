import { doAt, dustAt, ghostAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { type DrawSpec, drawMoves } from "../shared/drawMoves";
import { executeMove } from "../shared/execute";
import { stormCut, stormFlick } from "./cut";
import { RAIJIN_SECONDS, raijinCues } from "./raijin";
import { thunderOnWounds } from "./thunder";

export const STORM_DRAW: DrawSpec = {
  glint: { at: 0.28, span: 0.12 },
  slide: 0.45,
  perfect: { reach: 150, power: 5, breaks: 2 },
  hasty: { reach: 60, power: 1.5 },
  tired: { reach: 100, power: 2.5, breaks: 1 },
  cut: stormCut,
};

/** no scabbard: quick spark cuts, a thunder chop, lightning called on wounds, flashes from foe to foe */
export const STORM_MOVES: Readonly<Record<string, MoveDef>> = {
  ...drawMoves(STORM_DRAW),
  tap1: {
    name: "Spark cut",
    button: "light",
    time: 0.26,
    link: 0.13,
    cancel: 0.13,
    frames: [
      { at: 0, frame: "tap1a", squash: [0.95, 1.05] },
      { at: 0.025, frame: "tap1b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.07, vx: 150, settle: true }],
    hits: [{ at: 0.035, until: 0.07, box: [-2, -36, 38, 0], power: 0.8, push: 15 }],
    cues: [slashAt(0.025, { radius: 30, from: 40, to: -40, width: 8, squash: 0.5, life: 0.09 })],
  },
  tap2: {
    name: "Spark return",
    button: "light",
    time: 0.3,
    link: 0.16,
    cancel: 0.16,
    frames: [
      { at: 0, frame: "tap2a", squash: [0.95, 1.05] },
      { at: 0.04, frame: "tap2b", squash: [1.12, 0.93] },
    ],
    motion: [{ at: 0.03, until: 0.08, vx: 150, settle: true }],
    hits: [{ at: 0.05, until: 0.09, box: [-4, -40, 40, 0], power: 0.9, push: 20 }],
    cues: [slashAt(0.04, { radius: 32, from: 120, to: -50, width: 8, life: 0.09 })],
  },
  chop: {
    name: "Thunder chop",
    button: "heavy",
    time: 0.4,
    cancel: 0.26,
    frames: [
      { at: 0, frame: "chopA", squash: [0.92, 1.08] },
      { at: 0.14, frame: "chopB", squash: [1.18, 0.86] },
    ],
    motion: [{ at: 0.1, until: 0.18, vx: 160, settle: true }],
    hits: [{ at: 0.15, until: 0.19, box: [-4, -48, 38, 4], power: 2.2, breaks: 1, push: 60 }],
    cues: [slashAt(0.12, { radius: 36, from: 110, to: -70, width: 13 }), dustAt(0.15, 3, 14)],
  },
  call: {
    name: "Thunder",
    button: "heavy",
    time: 0.34,
    cancel: 0.22,
    frames: [
      { at: 0, frame: "callA", squash: [0.9, 1.1] },
      { at: 0.24, frame: "click", squash: [1.04, 0.97] },
    ],
    cues: [doAt(0.08, thunderOnWounds)],
  },
  chainDraw: {
    name: "Chain draw",
    button: "light",
    kind: "heavy",
    time: 0.32,
    link: 0.1,
    cancel: 0.18,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 0.16],
    frames: [
      { at: 0, frame: "stillCut", squash: [1.3, 0.82] },
      { at: 0.05, frame: "draw", squash: [1.12, 0.92] },
      { at: 0.2, frame: "recover" },
    ],
  },
  flash: {
    name: "Flash Draw",
    button: "core",
    time: 0.34,
    link: 0.12,
    cancel: 0.18,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 0.18],
    frames: [
      { at: 0, frame: "flash", squash: [1.3, 0.8] },
      { at: 0.08, frame: "draw", squash: [1.1, 0.93] },
      { at: 0.22, frame: "recover" },
    ],
    cues: [dustAt(0, 3)],
  },
  evade: {
    name: "Flash step",
    button: "evade",
    time: 0.26,
    cancel: 0.18,
    gravity: 0,
    always: true,
    safe: [0, 0.2],
    frames: [{ at: 0, frame: "flashStep", squash: [1.24, 0.84] }],
    motion: [{ at: 0, until: 0.16, vx: 420 }],
    cues: [...ghostAt(0, 0.05, 0.1), dustAt(0, 3)],
  },
  thunder: {
    name: "Thunder Stance",
    button: "skill",
    energy: 40,
    time: 0.4,
    cancel: 0.24,
    always: true,
    frames: [{ at: 0, frame: "thunder", squash: [1.1, 0.92] }],
  },
  raijin: {
    name: "Raijin",
    button: "burst",
    time: RAIJIN_SECONDS,
    cancel: RAIJIN_SECONDS - 0.1,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, RAIJIN_SECONDS],
    frames: [
      { at: 0, frame: "stillA", squash: [0.92, 1.1] },
      { at: 0.2, frame: "stillCut", ghost: true },
      { at: RAIJIN_SECONDS - 0.3, frame: "power", squash: [1.1, 0.92] },
    ],
    cues: raijinCues(),
  },
  execute: executeMove(() => stormCut("perfect", 60), stormFlick),
};
