import { bookAt, dustAt, ghostAt, shakeAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { RAMPS } from "../../../vfx";

/** the finisher after the fifth step, from the plainest (no change of blade) to the most splendid (four) */
export const FINISHER_IDS = ["fin0", "fin1", "fin2", "fin3", "fin4"] as const;

export const FINISHERS: Readonly<Record<string, MoveDef>> = {
  fin0: {
    name: "Lean Cut",
    button: "heavy",
    kind: "heavy",
    time: 0.5,
    cancel: 0.36,
    frames: [
      { at: 0, frame: "finA", squash: [0.94, 1.06] },
      { at: 0.16, frame: "lean", squash: [1.12, 0.92] },
    ],
    motion: [{ at: 0.13, until: 0.2, vx: 100, settle: true }],
    hits: [{ at: 0.18, until: 0.22, box: [-4, -38, 46, 2], power: 1.49, breaks: 1, push: 90 }],
    cues: [slashAt(0.15, { radius: 40, from: 120, to: -40, width: 13 })],
  },
  fin1: {
    name: "Half Moon",
    button: "heavy",
    kind: "heavy",
    time: 0.54,
    cancel: 0.38,
    frames: [
      { at: 0, frame: "finA", squash: [0.93, 1.07] },
      { at: 0.16, frame: "finLow", squash: [1.16, 0.9] },
    ],
    motion: [{ at: 0.13, until: 0.21, vx: 120, settle: true }],
    hits: [{ at: 0.18, until: 0.24, box: [-30, -40, 54, 4], power: 2.18, breaks: 2, push: 140, around: true }],
    cues: [slashAt(0.15, { radius: 50, from: 205, to: -40, width: 18, squash: 0.5, life: 0.22 })],
  },
  fin2: {
    name: "Crossing",
    button: "heavy",
    kind: "heavy",
    time: 0.56,
    cancel: 0.4,
    frames: [
      { at: 0, frame: "finA", squash: [0.92, 1.08] },
      { at: 0.15, frame: "finCross", squash: [1.18, 0.88] },
    ],
    motion: [{ at: 0.12, until: 0.2, vx: 130, settle: true }],
    hits: [
      { at: 0.17, until: 0.2, box: [-4, -48, 54, 4], power: 1.44, breaks: 1, push: 40 },
      { at: 0.23, until: 0.26, box: [-4, -48, 54, 4], power: 1.44, breaks: 1, push: 130 },
    ],
    cues: [
      slashAt(0.14, { radius: 48, from: 140, to: -55, width: 17, ramp: RAMPS.dusk }),
      slashAt(0.2, { radius: 44, from: -55, to: 140, width: 13, ramp: RAMPS.dawn }),
    ],
  },
  fin3: {
    name: "Twilight",
    button: "heavy",
    kind: "heavy",
    time: 0.64,
    cancel: 0.46,
    frames: [
      { at: 0, frame: "finA", squash: [0.93, 1.07] },
      { at: 0.12, frame: "finSpin", squash: [1.1, 0.94] },
      { at: 0.3, frame: "finCross", squash: [1.2, 0.88] },
    ],
    motion: [{ at: 0.28, until: 0.36, vx: 150, settle: true }],
    hits: [
      { at: 0.13, until: 0.27, every: 0.07, box: [-40, -42, 40, 4], power: 0.8, breaks: 0.5, push: 20, around: true },
      { at: 0.31, until: 0.35, box: [-6, -48, 58, 4], power: 1.84, breaks: 1, push: 160 },
    ],
    cues: [
      slashAt(0.12, { radius: 42, from: 0, to: 355, width: 12, squash: 0.45, ramp: RAMPS.dusk }),
      slashAt(0.2, { radius: 36, from: 180, to: 535, width: 9, squash: 0.45, ramp: RAMPS.dawn }),
      slashAt(0.29, { radius: 50, from: 150, to: -60, width: 19, life: 0.22 }),
    ],
  },
  fin4: {
    name: "Eclipse",
    button: "heavy",
    kind: "heavy",
    time: 0.78,
    cancel: 0.58,
    armor: [0.04, 0.42],
    frames: [
      { at: 0, frame: "finA", squash: [0.9, 1.1] },
      { at: 0.12, frame: "finHigh", squash: [0.9, 1.12] },
      { at: 0.38, frame: "finSlam", squash: [1.24, 0.8] },
    ],
    motion: [
      { at: 0.1, until: 0.2, vx: 90, vy: -260 },
      { at: 0.3, until: 0.4, vx: 120, vy: 420 },
    ],
    hits: [
      {
        at: 0.4,
        until: 0.45,
        box: [-44, -52, 62, 6],
        power: 3.91,
        breaks: 3,
        push: 170,
        around: true,
        weight: "crush",
      },
    ],
    cues: [
      ...ghostAt(0.14, 0.24, 0.34),
      slashAt(0.35, { radius: 56, from: 165, to: -80, width: 24, life: 0.24, ramp: RAMPS.dusk }),
      slashAt(0.37, { radius: 48, from: -80, to: 165, width: 14, life: 0.2, ramp: RAMPS.dawn }),
      bookAt(0.4, { book: "orb", ahead: 18, up: 14, size: 70, life: 0.24, ramp: RAMPS.dusk }),
      bookAt(0.41, { book: "burstHeavy", ahead: 18, up: 14, size: 80, life: 0.26, ramp: RAMPS.dawn }),
      dustAt(0.4, 9, 20),
      shakeAt(0.4, 0.18, 2.6),
    ],
  },
};
