import { bookAt, ghostAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { RAMPS } from "../../../vfx";

/** an endless dance: the same blade again plays its two steps in turn, a change of blade plays a turning step */
export const FLOW_STEPS: Readonly<Record<string, MoveDef>> = {
  edDusk1: {
    name: "Gliding Dusk",
    button: "light",
    time: 0.4,
    link: 0.2,
    frames: [
      { at: 0, frame: "edDusk1a", squash: [0.94, 1.06] },
      { at: 0.07, frame: "edDusk1b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.13, vx: 130, settle: true }],
    hits: [{ at: 0.09, until: 0.13, box: [-4, -38, 46, 2], power: 1.2, push: 40 }],
    cues: [slashAt(0.065, { radius: 40, from: 150, to: -30, width: 13, squash: 0.5, ramp: RAMPS.dusk })],
  },
  edDusk2: {
    name: "Falling Dusk",
    button: "light",
    time: 0.42,
    link: 0.22,
    frames: [
      { at: 0, frame: "edDusk2a", squash: [0.9, 1.08] },
      { at: 0.08, frame: "edDusk2b", squash: [1.16, 0.9] },
    ],
    motion: [{ at: 0.03, until: 0.13, vx: 110, settle: true }],
    hits: [{ at: 0.1, until: 0.14, box: [-4, -50, 46, 2], power: 1.25, push: 45 }],
    cues: [slashAt(0.075, { radius: 42, from: 110, to: -80, width: 14, ramp: RAMPS.dusk })],
  },
  edDuskTurn: {
    name: "Turning Dusk",
    button: "light",
    time: 0.44,
    link: 0.24,
    frames: [
      { at: 0, frame: "edTurnJa", squash: [1.04, 0.96] },
      { at: 0.08, frame: "edTurnJb", squash: [1.16, 0.9] },
    ],
    motion: [{ at: 0.04, until: 0.14, vx: 90, settle: true }],
    hits: [{ at: 0.09, until: 0.15, box: [-40, -40, 46, 2], power: 1.35, push: 50, around: true }],
    cues: [slashAt(0.06, { radius: 44, from: 200, to: -150, width: 13, squash: 0.42, ramp: RAMPS.dusk })],
  },
  edDawn1: {
    name: "Gold Flick",
    button: "heavy",
    kind: "light",
    time: 0.28,
    link: 0.13,
    frames: [
      { at: 0, frame: "edDawn1a", squash: [0.95, 1.05] },
      { at: 0.04, frame: "edDawn1b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0, until: 0.08, vx: 430, settle: true }],
    hits: [{ at: 0.06, until: 0.09, box: [0, -30, 30, -6], power: 0.85, push: 30 }],
    cues: [bookAt(0.05, { book: "thrust", ahead: 22, size: 32, life: 0.1, ramp: RAMPS.dawn })],
  },
  edDawn2: {
    name: "Pirouette",
    button: "heavy",
    kind: "light",
    time: 0.32,
    link: 0.16,
    frames: [
      { at: 0, frame: "edDawn2a", squash: [0.94, 1.06] },
      { at: 0.05, frame: "edDawn2b", squash: [1.12, 0.92] },
    ],
    motion: [{ at: 0, until: 0.08, vx: 380, settle: true }],
    hits: [{ at: 0.07, until: 0.1, box: [-6, -36, 34, -2], power: 0.95, push: 35 }],
    cues: [slashAt(0.05, { radius: 28, from: 60, to: -40, width: 9, ramp: RAMPS.dawn })],
  },
  edDawnTurn: {
    name: "Turning Dawn",
    button: "heavy",
    kind: "light",
    time: 0.34,
    link: 0.17,
    frames: [
      { at: 0, frame: "edTurnKa", squash: [1.08, 0.92] },
      { at: 0.05, frame: "edTurnKb", squash: [0.9, 1.1] },
    ],
    motion: [{ at: 0, until: 0.08, vx: 320, settle: true }],
    hits: [{ at: 0.07, until: 0.12, box: [-28, -44, 34, 2], power: 1.05, push: 40, around: true }],
    cues: [slashAt(0.05, { radius: 30, from: -150, to: 200, width: 10, squash: 0.6, ramp: RAMPS.dawn })],
  },
};

/** in Eclipse every press strikes with both blades */
export const TWIN_STEPS: Readonly<Record<string, MoveDef>> = {
  twinDusk: {
    name: "Twin Sweep",
    button: "light",
    time: 0.38,
    link: 0.18,
    always: true,
    frames: [
      { at: 0, frame: "twinJa", squash: [0.94, 1.06] },
      { at: 0.06, frame: "twinJb", squash: [1.16, 0.9] },
    ],
    motion: [{ at: 0.02, until: 0.12, vx: 140, settle: true }],
    hits: [{ at: 0.08, until: 0.13, box: [-10, -42, 52, 2], power: 1.55, push: 60 }],
    cues: [
      slashAt(0.055, { radius: 44, from: 150, to: -40, width: 14, ramp: RAMPS.dusk }),
      slashAt(0.07, { radius: 36, from: 140, to: -50, width: 8, ramp: RAMPS.dawn }),
    ],
  },
  twinDawn: {
    name: "Twin Thrust",
    button: "heavy",
    kind: "heavy",
    time: 0.32,
    link: 0.16,
    always: true,
    frames: [
      { at: 0, frame: "twinKa", squash: [1.06, 0.94] },
      { at: 0.05, frame: "twinKb", squash: [1.2, 0.88] },
    ],
    motion: [{ at: 0.03, until: 0.1, vx: 180, settle: true }],
    hits: [{ at: 0.06, until: 0.1, box: [0, -32, 40, -4], power: 1.45, breaks: 0.5, push: 70 }],
    cues: [
      bookAt(0.05, { book: "thrust", ahead: 26, up: 20, size: 42, life: 0.1, ramp: RAMPS.dusk }),
      bookAt(0.055, { book: "thrust", ahead: 26, up: 14, size: 36, life: 0.1, ramp: RAMPS.dawn }),
    ],
  },
  twinAir: {
    name: "Twin Fall",
    button: "light",
    time: 0.36,
    link: 0.2,
    gravity: 0.3,
    steer: 0.6,
    lands: true,
    always: true,
    frames: [{ at: 0, frame: "twinAir", squash: [0.92, 1.08] }],
    motion: [{ at: 0, until: 0.06, vy: -70 }],
    hits: [{ at: 0.05, until: 0.14, box: [-30, -46, 40, 14], power: 1.2, push: 60, around: true }],
    cues: [
      ...ghostAt(0.08),
      slashAt(0.04, { radius: 38, from: 120, to: -120, width: 12, ramp: RAMPS.dusk }),
      slashAt(0.06, { radius: 32, from: 110, to: -130, width: 8, ramp: RAMPS.dawn }),
    ],
  },
};
