import { bookAt, dustAt, ghostAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { RAMPS } from "../../../vfx";

/** J: the long Dusk blade, wide and slow, one move for each step of the weave */
export const DUSK_STEPS: Readonly<Record<string, MoveDef>> = {
  dusk1: {
    name: "Dusk Draw",
    button: "light",
    time: 0.42,
    link: 0.22,
    frames: [
      { at: 0, frame: "dusk1a", squash: [0.94, 1.06] },
      { at: 0.07, frame: "dusk1b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.12, vx: 110, settle: true }],
    hits: [{ at: 0.09, until: 0.13, box: [-4, -38, 48, 2], power: 1.1, push: 16 }],
    cues: [slashAt(0.065, { radius: 42, from: 160, to: -25, width: 15, squash: 0.55, ramp: RAMPS.dusk })],
  },
  dusk2: {
    name: "Low Reap",
    button: "light",
    time: 0.44,
    link: 0.24,
    frames: [
      { at: 0, frame: "dusk2a", squash: [1.06, 0.94] },
      { at: 0.08, frame: "dusk2b", squash: [1.18, 0.86] },
    ],
    motion: [{ at: 0.03, until: 0.13, vx: 90, settle: true }],
    hits: [{ at: 0.1, until: 0.15, box: [-22, -16, 52, 2], power: 1, push: 8, stun: 0.3, around: true }],
    cues: [
      slashAt(0.075, { radius: 46, up: 5, from: 205, to: -15, width: 12, squash: 0.28, ramp: RAMPS.dusk }),
      dustAt(0.1, 4, 30),
    ],
  },
  dusk3: {
    name: "Rising Moon",
    button: "light",
    time: 0.46,
    link: 0.26,
    frames: [
      { at: 0, frame: "dusk3a", squash: [1.06, 0.94] },
      { at: 0.08, frame: "dusk3b", squash: [0.88, 1.14] },
    ],
    motion: [{ at: 0.03, until: 0.12, vx: 80, settle: true }],
    hits: [{ at: 0.1, until: 0.15, box: [-2, -62, 42, 2], power: 1.2, launch: -150 }],
    cues: [slashAt(0.075, { radius: 42, from: -70, to: 105, width: 15, ramp: RAMPS.dusk })],
  },
  dusk4: {
    name: "Hook",
    button: "light",
    time: 0.5,
    link: 0.3,
    frames: [
      { at: 0, frame: "dusk4a", squash: [0.9, 1.06] },
      { at: 0.11, frame: "dusk4b", squash: [1.2, 0.9] },
    ],
    motion: [{ at: 0.09, until: 0.16, vx: 170, settle: true }],
    hits: [{ at: 0.12, until: 0.17, box: [8, -30, 70, -6], power: 1.3, pull: 20 }],
    cues: [bookAt(0.11, { book: "thrust", ahead: 42, size: 66, life: 0.14, ramp: RAMPS.dusk })],
  },
  dusk5: {
    name: "Nightfall",
    button: "light",
    time: 0.56,
    link: 0.34,
    frames: [
      { at: 0, frame: "dusk5a", squash: [0.9, 1.1] },
      { at: 0.15, frame: "dusk5b", squash: [1.2, 0.86] },
    ],
    motion: [{ at: 0.12, until: 0.2, vx: 120, settle: true }],
    hits: [{ at: 0.16, until: 0.21, box: [-36, -50, 54, 4], power: 1.7, push: 140, around: true }],
    cues: [
      slashAt(0.13, { radius: 52, from: 120, to: -95, width: 20, squash: 0.62, ramp: RAMPS.dusk, life: 0.22 }),
      dustAt(0.17, 6, 30),
    ],
  },
};

/** K: the short Dawn blade, quick and close; it chips the break bar and turns heavy against a guard */
export const DAWN_STEPS: Readonly<Record<string, MoveDef>> = {
  dawn1: {
    name: "First Light",
    button: "heavy",
    kind: "light",
    time: 0.3,
    link: 0.14,
    frames: [
      { at: 0, frame: "dawn1a", squash: [0.95, 1.05] },
      { at: 0.04, frame: "dawn1b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0, until: 0.08, vx: 430, settle: true }],
    hits: [{ at: 0.06, until: 0.09, box: [0, -30, 34, -6], power: 0.75, push: 12 }],
    cues: [bookAt(0.05, { book: "thrust", ahead: 22, size: 32, life: 0.1, ramp: RAMPS.dawn })],
  },
  dawn2: {
    name: "Twin Prick",
    button: "heavy",
    kind: "light",
    time: 0.34,
    link: 0.18,
    frames: [
      { at: 0, frame: "dawn2a", squash: [0.95, 1.05] },
      { at: 0.04, frame: "dawn2b", squash: [1.12, 0.92] },
      { at: 0.1, frame: "dawn1b", squash: [1.1, 0.94] },
    ],
    motion: [{ at: 0, until: 0.08, vx: 380, settle: true }],
    hits: [{ at: 0.06, until: 0.17, every: 0.09, box: [0, -32, 36, -4], power: 0.5, push: 8 }],
    cues: [
      bookAt(0.05, { book: "thrust", ahead: 20, up: 22, size: 28, life: 0.08, angle: -20, ramp: RAMPS.dawn }),
      bookAt(0.14, { book: "thrust", ahead: 22, size: 30, life: 0.08, ramp: RAMPS.dawn }),
    ],
  },
  dawn3: {
    name: "Sunstep",
    button: "heavy",
    kind: "light",
    time: 0.36,
    link: 0.2,
    frames: [
      { at: 0, frame: "dawn3a", squash: [1.06, 0.94] },
      { at: 0.05, frame: "dawn3b", squash: [1.22, 0.86] },
    ],
    motion: [{ at: 0.02, until: 0.12, vx: 480, settle: true }],
    hits: [{ at: 0.06, until: 0.14, box: [0, -30, 30, -4], power: 0.9, push: 20 }],
    cues: [...ghostAt(0.05, 0.09), bookAt(0.07, { book: "thrust", ahead: 24, size: 36, life: 0.1, ramp: RAMPS.dawn })],
  },
  dawn4: {
    name: "Glint",
    button: "heavy",
    kind: "light",
    time: 0.34,
    link: 0.18,
    frames: [
      { at: 0, frame: "dawn4a", squash: [0.96, 1.04] },
      { at: 0.05, frame: "dawn4b", squash: [1.12, 0.92] },
    ],
    motion: [{ at: 0, until: 0.08, vx: 320, settle: true }],
    hits: [{ at: 0.07, until: 0.11, box: [-24, -34, 34, 2], power: 0.8, push: 20, around: true }],
    cues: [slashAt(0.05, { radius: 28, from: 200, to: -160, width: 10, squash: 0.5, ramp: RAMPS.dawn })],
  },
  dawn5: {
    name: "Daybreak",
    button: "heavy",
    kind: "heavy",
    time: 0.42,
    link: 0.26,
    cancel: 0.26,
    frames: [
      { at: 0, frame: "dawn5a", squash: [1.08, 0.92] },
      { at: 0.09, frame: "dawn5b", squash: [0.88, 1.14] },
    ],
    motion: [{ at: 0.04, until: 0.12, vx: 300, settle: true }],
    hits: [{ at: 0.1, until: 0.15, box: [-2, -56, 36, 2], power: 1.6, breaks: 1, launch: -220 }],
    cues: [slashAt(0.08, { radius: 34, from: -80, to: 95, width: 14, ramp: RAMPS.dawn }), dustAt(0.1, 3)],
  },
};

/** in the air: Dusk turns a full circle, Dawn dives and springs off what it strikes */
export const AIR_STEPS: Readonly<Record<string, MoveDef>> = {
  airDusk: {
    name: "Dusk Wheel",
    button: "light",
    time: 0.36,
    link: 0.2,
    gravity: 0.3,
    steer: 0.6,
    lands: true,
    frames: [
      { at: 0, frame: "airDusk", squash: [0.94, 1.06] },
      { at: 0.06, frame: "airDusk", angle: -120 },
      { at: 0.12, frame: "airDusk", angle: -240 },
      { at: 0.18, frame: "airDusk" },
    ],
    motion: [{ at: 0, until: 0.06, vy: -80 }],
    hits: [{ at: 0.05, until: 0.16, box: [-36, -48, 36, 10], power: 1, push: 60, around: true }],
    cues: [slashAt(0.04, { radius: 38, from: 0, to: 355, width: 12, ramp: RAMPS.dusk })],
  },
  airDawn: {
    name: "Falling Dawn",
    button: "heavy",
    kind: "light",
    time: 0.5,
    cancel: 0.5,
    lands: true,
    frames: [{ at: 0, frame: "airDawn", squash: [0.9, 1.1] }],
    motion: [{ at: 0.04, until: 0.5, vx: 140, vy: 360 }],
    hits: [{ at: 0.05, until: 0.5, box: [-4, -20, 28, 14], power: 0.9, push: 30 }],
    cues: ghostAt(0.08, 0.16),
  },
};
