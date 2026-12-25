import { bookAt, doAt, dustAt, finishExecution, ghostAt, slashAt, soundAt } from "../../../combat";
import { sfx } from "../../../services/audio";
import type { MoveDef } from "../../../types/moves";
import { RAMPS } from "../../../vfx";
import { BASE_TOOLS } from "../base/toolMoves";
import { blackVeil } from "./blackVeil";
import { throwDaggers } from "./daggers";
import { hundredKnivesCues } from "./hundredKnives";

/** J: four quick cuts, weak from the front and twice as strong into a foe's back */
export const SHADE_CUTS: Readonly<Record<string, MoveDef>> = {
  nsCut1: {
    name: "Low Slash",
    button: "light",
    time: 0.32,
    link: 0.16,
    frames: [
      { at: 0, frame: "nsCut1a", squash: [1.05, 0.95] },
      { at: 0.05, frame: "nsCut1b", squash: [1.16, 0.9] },
    ],
    motion: [{ at: 0.02, until: 0.1, vx: 140, settle: true }],
    hits: [{ at: 0.06, until: 0.1, box: [-2, -26, 32, 2], power: 0.8, push: 25 }],
    cues: [slashAt(0.045, { radius: 28, up: 10, from: 160, to: -20, width: 9, squash: 0.45 })],
  },
  nsCut2: {
    name: "Drop Stab",
    button: "light",
    time: 0.32,
    link: 0.16,
    frames: [
      { at: 0, frame: "nsCut2a", squash: [0.94, 1.06] },
      { at: 0.05, frame: "nsCut2b", squash: [1.12, 0.92] },
    ],
    hits: [{ at: 0.06, until: 0.1, box: [0, -36, 28, -2], power: 0.85, push: 25 }],
    cues: [bookAt(0.05, { book: "thrust", ahead: 18, up: 22, size: 28, life: 0.09, angle: -40 })],
  },
  nsCut3: {
    name: "Viper Lunge",
    button: "light",
    time: 0.4,
    link: 0.22,
    frames: [
      { at: 0, frame: "nsCut3a", squash: [1.08, 0.92] },
      { at: 0.07, frame: "nsCut3b", squash: [1.24, 0.84] },
    ],
    motion: [{ at: 0.05, until: 0.15, vx: 300, settle: true }],
    hits: [{ at: 0.08, until: 0.15, box: [0, -30, 34, -4], power: 1, push: 40 }],
    cues: [...ghostAt(0.07), bookAt(0.08, { book: "thrust", ahead: 26, size: 40, life: 0.1 })],
  },
  nsCut4: {
    name: "Throat Hook",
    button: "light",
    time: 0.44,
    link: 0.26,
    frames: [
      { at: 0, frame: "nsCut4a", squash: [0.95, 1.05] },
      { at: 0.08, frame: "nsCut4b", squash: [1.16, 0.9] },
    ],
    hits: [{ at: 0.1, until: 0.14, box: [-18, -42, 36, 2], power: 1.3, push: 60, around: true }],
    cues: [slashAt(0.07, { radius: 36, up: 24, from: 200, to: -40, width: 12, squash: 0.4 })],
  },
  airCut: {
    name: "Shade Wheel",
    button: "light",
    time: 0.32,
    link: 0.18,
    gravity: 0.3,
    steer: 0.6,
    lands: true,
    frames: [{ at: 0, frame: "airCut", squash: [1.1, 0.94] }],
    motion: [{ at: 0, until: 0.05, vy: -60 }],
    hits: [{ at: 0.05, until: 0.12, box: [-24, -40, 34, 10], power: 0.9, push: 40, around: true }],
    cues: [slashAt(0.04, { radius: 32, from: 140, to: -160, width: 10 })],
  },
};

/** K: poisoned daggers; after one, two or three cuts a fan, a back flip throw, and a pinning blade */
export const DAGGERS: Readonly<Record<string, MoveDef>> = {
  dagger: {
    name: "Dagger",
    button: "heavy",
    time: 0.34,
    cancel: 0.2,
    frames: [
      { at: 0, frame: "throwA", squash: [0.94, 1.06] },
      { at: 0.07, frame: "throwB", squash: [1.14, 0.92] },
    ],
    cues: [doAt(0.08, (run) => throwDaggers(run, [{ angle: 0, power: 0.9, breaks: 0 }]))],
  },
  fan: {
    name: "Fan of Knives",
    button: "heavy",
    time: 0.4,
    cancel: 0.24,
    frames: [
      { at: 0, frame: "throwA", squash: [0.92, 1.07] },
      { at: 0.09, frame: "fanB", squash: [1.16, 0.9] },
    ],
    cues: [
      doAt(0.1, (run) =>
        throwDaggers(run, [
          { angle: 14, power: 0.75, breaks: 0.5 },
          { angle: 0, power: 0.75, breaks: 0.5 },
          { angle: -10, power: 0.75, breaks: 0.5 },
        ]),
      ),
    ],
  },
  flipThrow: {
    name: "Back Flip Throw",
    button: "heavy",
    time: 0.46,
    cancel: 0.3,
    turns: false,
    frames: [
      { at: 0, frame: "flipThrow", squash: [0.9, 1.1] },
      { at: 0.1, frame: "flipThrow", angle: 120 },
      { at: 0.2, frame: "flipThrow", angle: 240 },
      { at: 0.32, frame: "airThrow" },
    ],
    motion: [{ at: 0, until: 0.08, vx: -170, vy: -250 }],
    cues: [
      doAt(0.16, (run) =>
        throwDaggers(run, [
          { angle: -22, power: 0.9, breaks: 0.5 },
          { angle: -38, power: 0.9, breaks: 0.5 },
        ]),
      ),
    ],
  },
  pin: {
    name: "Nightpin",
    button: "heavy",
    time: 0.52,
    cancel: 0.36,
    frames: [
      { at: 0, frame: "pinA", squash: [0.9, 1.1] },
      { at: 0.17, frame: "pinB", squash: [1.2, 0.88] },
    ],
    motion: [{ at: 0.15, until: 0.22, vx: 90, settle: true }],
    cues: [doAt(0.18, (run) => throwDaggers(run, [{ angle: 0, power: 2.2, breaks: 2, stun: 1.2 }])), dustAt(0.18, 4)],
  },
  airThrow: {
    name: "Air Dagger",
    button: "heavy",
    time: 0.32,
    cancel: 0.2,
    gravity: 0.2,
    lands: true,
    frames: [{ at: 0, frame: "airThrow", squash: [1.1, 0.94] }],
    cues: [
      doAt(0.06, (run) =>
        throwDaggers(run, [
          { angle: 0, power: 0.85, breaks: 0 },
          { angle: -24, power: 0.85, breaks: 0 },
        ]),
      ),
    ],
  },
};

export const SHADE_TOOLS: Readonly<Record<string, MoveDef>> = {
  evade: {
    name: "Shadow Roll",
    button: "evade",
    time: 0.36,
    cancel: 0.28,
    always: true,
    safe: [0, 0.26],
    frames: [
      { at: 0, frame: "roll", squash: [1.1, 0.9] },
      { at: 0.09, frame: "roll", angle: -120 },
      { at: 0.18, frame: "roll", angle: -240 },
      { at: 0.27, frame: "nsCut3a" },
    ],
    motion: [{ at: 0, until: 0.28, vx: 300, settle: true }],
    cues: [soundAt(0, () => sfx.evade()), dustAt(0.02, 3)],
  },
  vanish: {
    name: "Vanish",
    button: "core",
    time: 0.22,
    cancel: 0.12,
    always: true,
    safe: [0, 0.22],
    frames: [{ at: 0, frame: "vanish", squash: [1.12, 0.9] }],
  },
  veil: {
    name: "Black Veil",
    button: "skill",
    energy: 40,
    time: 0.42,
    cancel: 0.26,
    always: true,
    frames: [
      { at: 0, frame: "veilA", squash: [1.08, 0.92] },
      { at: 0.12, frame: "veilB", squash: [0.92, 1.1] },
    ],
    cues: [doAt(0.12, blackVeil)],
  },
  burst: {
    name: "Hundred Knives",
    button: "burst",
    time: 1.3,
    cancel: 1.2,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 1.3],
    frames: [
      { at: 0, frame: "burstA", squash: [0.9, 1.12] },
      { at: 0.3, frame: "fanB" },
      { at: 0.6, frame: "throwB" },
      { at: 0.9, frame: "burstB", squash: [1.2, 0.86] },
    ],
    cues: hundredKnivesCues(),
  },
  execute: {
    ...BASE_TOOLS.execute,
    cues: [
      ...ghostAt(0.02, 0.08, 0.14),
      slashAt(0.22, { radius: 48, from: 160, to: -60, width: 18, life: 0.22, ramp: RAMPS.jade }),
      slashAt(0.25, { radius: 40, from: -60, to: 160, width: 10, life: 0.2, ramp: RAMPS.jade }),
      doAt(0.28, finishExecution),
      dustAt(0.28, 8, 14),
    ],
  },
};
