import { bookAt, doAt, dustAt, finishExecution, ghostAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { breakGround } from "../shared/common";
import { throwSword } from "../shared/sword";
import { thousandBladesCues } from "../shared/thousandBlades";

const THROW_AT = 0.09;
const PLANT_AT = 0.08;
const BREAKER_AT = 0.33;

export const KAEL_STRING: Readonly<Record<string, MoveDef>> = {
  cut1: {
    name: "First cut",
    button: "light",
    time: 0.36,
    link: 0.19,
    frames: [
      { at: 0, frame: "cut1a", squash: [0.95, 1.05] },
      { at: 0.06, frame: "cut1b", squash: [1.12, 0.93] },
    ],
    motion: [{ at: 0.02, until: 0.12, vx: 130, settle: true }],
    hits: [{ at: 0.08, until: 0.12, box: [-4, -36, 38, 2], power: 1, push: 40 }],
    cues: [slashAt(0.055, { radius: 31, from: 110, to: -50, width: 13 })],
  },
  cut2: {
    name: "Back cut",
    button: "light",
    time: 0.36,
    link: 0.19,
    frames: [
      { at: 0, frame: "cut2a", squash: [0.96, 1.04] },
      { at: 0.06, frame: "cut2b", squash: [1.1, 0.94] },
    ],
    motion: [{ at: 0.02, until: 0.12, vx: 130, settle: true }],
    hits: [{ at: 0.08, until: 0.12, box: [-4, -38, 40, 2], power: 1.05, push: 45 }],
    cues: [slashAt(0.055, { radius: 33, from: -45, to: 115, width: 13 })],
  },
  cut3: {
    name: "Turning cut",
    button: "light",
    time: 0.42,
    link: 0.24,
    frames: [
      { at: 0, frame: "cut3a", squash: [0.94, 1.05] },
      { at: 0.08, frame: "cut3b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.03, until: 0.16, vx: 170, settle: true }],
    hits: [{ at: 0.1, until: 0.16, box: [-30, -32, 40, 2], power: 1.25, push: 60, around: true }],
    cues: [slashAt(0.07, { radius: 35, from: 200, to: -30, width: 14, squash: 0.5 })],
  },
  cut4: {
    name: "Long thrust",
    button: "light",
    time: 0.5,
    link: 0.34,
    frames: [
      { at: 0, frame: "cut4a", squash: [0.9, 1.06] },
      { at: 0.12, frame: "cut4b", squash: [1.2, 0.9] },
    ],
    motion: [{ at: 0.1, until: 0.2, vx: 260, settle: true }],
    hits: [{ at: 0.13, until: 0.2, box: [0, -28, 56, -6], power: 1.7, push: 150 }],
    cues: [bookAt(0.12, { book: "thrust", ahead: 34, size: 58, life: 0.16 }), dustAt(0.12)],
  },
};

export const KAEL_HEAVIES: Readonly<Record<string, MoveDef>> = {
  cleave: {
    name: "Cleave",
    button: "heavy",
    time: 0.62,
    cancel: 0.4,
    frames: [
      { at: 0, frame: "cleaveA", squash: [0.92, 1.08] },
      { at: 0.24, frame: "cleaveB", squash: [1.18, 0.86] },
    ],
    motion: [{ at: 0.18, until: 0.3, vx: 150, settle: true }],
    hits: [{ at: 0.26, until: 0.31, box: [-4, -48, 42, 4], power: 2.7, breaks: 1, push: 110 }],
    cues: [slashAt(0.22, { radius: 40, from: 150, to: -60, width: 19, life: 0.22 }), dustAt(0.27, 6, 20)],
  },
  lift: {
    name: "Lift",
    button: "heavy",
    time: 0.5,
    cancel: 0.28,
    frames: [
      { at: 0, frame: "liftA", squash: [1.1, 0.9] },
      { at: 0.12, frame: "liftB", squash: [0.88, 1.14] },
    ],
    motion: [{ at: 0.08, until: 0.18, vx: 90, settle: true }],
    hits: [{ at: 0.13, until: 0.19, box: [-4, -56, 36, 4], power: 1.9, breaks: 2, launch: -300 }],
    cues: [slashAt(0.1, { radius: 37, from: -70, to: 130, width: 17 }), dustAt(0.12)],
  },
  crescent: {
    name: "Crescent",
    button: "heavy",
    time: 0.58,
    cancel: 0.34,
    frames: [
      { at: 0, frame: "crescentA", squash: [0.92, 1.06] },
      { at: 0.14, frame: "crescentB", squash: [1.18, 0.9] },
    ],
    hits: [{ at: 0.15, until: 0.24, box: [-46, -32, 46, 4], power: 2.1, breaks: 2, push: 170, around: true }],
    cues: [slashAt(0.12, { radius: 46, from: 215, to: -145, width: 18, squash: 0.38, life: 0.26 })],
  },
  crescent2: {
    name: "Second Crescent",
    button: "heavy",
    time: 0.5,
    cancel: 0.3,
    turns: false,
    always: true,
    frames: [
      { at: 0, frame: "cut3a", squash: [0.95, 1.05] },
      { at: 0.1, frame: "crescentB", squash: [1.16, 0.9] },
    ],
    hits: [{ at: 0.11, until: 0.2, box: [-52, -34, 52, 4], power: 1.6, breaks: 1, push: 190, around: true }],
    cues: [slashAt(0.08, { radius: 54, from: -145, to: 215, width: 17, squash: 0.38, life: 0.26 })],
  },
  riftbreaker: {
    name: "Riftbreaker",
    button: "heavy",
    time: 0.76,
    cancel: 0.54,
    gravity: 0.6,
    frames: [
      { at: 0, frame: "breakA", squash: [0.9, 1.1] },
      { at: 0.3, frame: "breakB", squash: [1.24, 0.8] },
    ],
    motion: [
      { at: 0, until: 0.12, vx: 90, vy: -150 },
      { at: 0.22, until: 0.32, vx: 120, vy: 380 },
    ],
    armor: [0.1, 0.36],
    hits: [{ at: 0.32, until: 0.37, box: [-10, -50, 50, 6], power: 4, breaks: 3, push: 150, weight: "crush" }],
    cues: [
      slashAt(0.27, { radius: 48, from: 165, to: -70, width: 24, life: 0.24 }),
      bookAt(0.32, { book: "smash", ahead: 24, up: 8, size: 74, life: 0.28 }),
      dustAt(0.32, 9, 24),
      doAt(BREAKER_AT, breakGround),
    ],
  },
};

export const KAEL_AIR: Readonly<Record<string, MoveDef>> = {
  air1: {
    name: "Air cut",
    button: "light",
    time: 0.32,
    link: 0.17,
    gravity: 0.25,
    steer: 0.6,
    lands: true,
    frames: [
      { at: 0, frame: "air1a" },
      { at: 0.05, frame: "air1b", squash: [1.1, 0.94] },
    ],
    motion: [{ at: 0, until: 0.06, vy: -60 }],
    hits: [{ at: 0.07, until: 0.12, box: [-6, -36, 38, 8], power: 1, push: 40 }],
    cues: [slashAt(0.045, { radius: 32, from: 120, to: -70, width: 13 })],
  },
  air2: {
    name: "Air wheel",
    button: "light",
    time: 0.4,
    link: 0.24,
    gravity: 0.25,
    steer: 0.6,
    lands: true,
    frames: [
      { at: 0, frame: "air1a" },
      { at: 0.06, frame: "air2b", squash: [1.08, 0.95] },
    ],
    motion: [{ at: 0, until: 0.08, vy: -80 }],
    hits: [{ at: 0.08, until: 0.18, box: [-32, -42, 36, 12], power: 1.4, push: 70, around: true }],
    cues: [slashAt(0.05, { radius: 34, from: 220, to: -140, width: 14 })],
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
      { at: 0.12, until: 1.4, vx: 30, vy: 430 },
    ],
    hits: [{ at: 0.12, until: 1.4, box: [-14, -26, 20, 14], power: 1.8, breaks: 1, spike: true }],
    cues: ghostAt(0.14, 0.2, 0.26),
  },
};

export const KAEL_CORE: Readonly<Record<string, MoveDef>> = {
  evade: {
    name: "Blink",
    button: "evade",
    time: 0.27,
    cancel: 0.19,
    gravity: 0,
    always: true,
    safe: [0, 0.2],
    frames: [{ at: 0, frame: "evade", squash: [1.2, 0.86], ghost: true }],
    motion: [{ at: 0, until: 0.18, vx: 350 }],
    cues: [...ghostAt(0, 0.05, 0.1, 0.15), dustAt(0, 3)],
  },
  throw: {
    name: "Sword Throw",
    button: "core",
    time: 0.3,
    cancel: 0.16,
    gravity: 0.3,
    always: true,
    frames: [
      { at: 0, frame: "throwA", squash: [0.94, 1.05] },
      { at: 0.08, frame: "throwB", squash: [1.14, 0.92] },
    ],
    cues: [
      doAt(THROW_AT, (run) => {
        throwSword(run.n);
      }),
    ],
  },
  plant: {
    name: "Plant",
    button: "core",
    time: 0.28,
    cancel: 0.16,
    always: true,
    frames: [{ at: 0, frame: "plant", squash: [1.1, 0.9] }],
    cues: [
      doAt(PLANT_AT, (run) => {
        throwSword(run.n, true);
      }),
      dustAt(PLANT_AT),
    ],
  },
  arrive: {
    name: "Arrival",
    button: "core",
    time: 0.4,
    cancel: 0.16,
    link: 0.12,
    gravity: 0.15,
    turns: false,
    always: true,
    safe: [0, 0.2],
    frames: [
      { at: 0, frame: "warp", squash: [1.3, 0.76] },
      { at: 0.05, frame: "arrive", squash: [1.14, 0.9] },
    ],
    hits: [{ at: 0.05, until: 0.1, box: [-14, -36, 42, 4], power: 1.6, breaks: 1, push: 120 }],
    cues: [slashAt(0.035, { radius: 38, from: 140, to: -60, width: 18 })],
  },
  palm1: {
    name: "Crystal palm",
    button: "light",
    time: 0.26,
    link: 0.14,
    steer: 0.35,
    frames: [{ at: 0, frame: "palmA", squash: [1.08, 0.95] }],
    hits: [{ at: 0.06, until: 0.09, box: [-2, -30, 26, -4], power: 0.55, push: 50 }],
    cues: [bookAt(0.05, { book: "burst", ahead: 20, size: 22, life: 0.12 })],
  },
  palm2: {
    name: "Crystal palm",
    button: "light",
    time: 0.26,
    link: 0.14,
    steer: 0.35,
    frames: [{ at: 0, frame: "palmB", squash: [1.08, 0.95] }],
    hits: [{ at: 0.06, until: 0.09, box: [-2, -30, 26, -4], power: 0.55, push: 50 }],
    cues: [bookAt(0.05, { book: "burst", ahead: 20, size: 22, life: 0.12 })],
  },
  palmHeavy: {
    name: "Crystal burst",
    button: "heavy",
    time: 0.5,
    cancel: 0.3,
    frames: [
      { at: 0, frame: "palmA", squash: [0.92, 1.06] },
      { at: 0.16, frame: "palmB", squash: [1.2, 0.88] },
    ],
    hits: [{ at: 0.17, until: 0.21, box: [-4, -36, 36, 4], power: 1.4, breaks: 1, push: 260 }],
    cues: [bookAt(0.16, { book: "burstHeavy", ahead: 22, size: 46, life: 0.2 })],
  },
  riftcross: {
    name: "Rift Cross",
    button: "skill",
    energy: 40,
    time: 0.42,
    cancel: 0.24,
    gravity: 0.2,
    always: true,
    frames: [{ at: 0, frame: "cross", squash: [0.92, 1.08] }],
  },
  burst: {
    name: "Thousand Blades",
    button: "burst",
    time: 1.7,
    cancel: 1.6,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 1.7],
    frames: [
      { at: 0, frame: "burstA", squash: [0.9, 1.12] },
      { at: 0.32, frame: "power", squash: [0.92, 1.1] },
      { at: 1.42, frame: "breakB", squash: [1.24, 0.82] },
    ],
    cues: thousandBladesCues(),
  },
  execute: {
    name: "Execution",
    button: "heavy",
    kind: "execute",
    time: 0.66,
    cancel: 0.5,
    gravity: 0,
    turns: false,
    always: true,
    frames: [
      { at: 0, frame: "executeA", squash: [0.9, 1.12] },
      { at: 0.26, frame: "executeB", squash: [1.3, 0.78] },
    ],
    motion: [
      { at: 0, until: 0.14, vy: -260, settle: true },
      { at: 0.2, until: 0.3, vx: 160, vy: 420 },
    ],
    cues: [
      ...ghostAt(0.02, 0.08, 0.14, 0.22),
      slashAt(0.24, { radius: 56, from: 170, to: -80, width: 30, life: 0.28 }),
      doAt(0.3, finishExecution),
      dustAt(0.3, 10, 14),
    ],
  },
};
