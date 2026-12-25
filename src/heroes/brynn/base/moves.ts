import { bookAt, doAt, dustAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { stanceMove } from "../shared/stance";
import { WORLD_SPLITTER_FRAMES, WORLD_SPLITTER_MOTION, worldSplitterCues } from "../shared/worldSplitter";
import { earthbreak, quakeWave, roarBlast } from "./blows";

export const BASE_SWINGS: Readonly<Record<string, MoveDef>> = {
  swing1: {
    name: "Wide Swing",
    button: "light",
    time: 0.58,
    link: 0.36,
    frames: [
      { at: 0, frame: "swing1a", squash: [0.93, 1.07] },
      { at: 0.17, frame: "swing1b", squash: [1.16, 0.9] },
    ],
    motion: [{ at: 0.14, until: 0.24, vx: 80, settle: true }],
    hits: [{ at: 0.2, until: 0.26, box: [-6, -44, 60, 4], power: 1.5, push: 70 }],
    cues: [slashAt(0.17, { radius: 52, from: 160, to: -40, width: 18, squash: 0.55 })],
  },
  swing2: {
    name: "Return Swing",
    button: "light",
    time: 0.6,
    link: 0.38,
    frames: [
      { at: 0, frame: "swing2a", squash: [0.94, 1.05] },
      { at: 0.17, frame: "swing2b", squash: [0.9, 1.14] },
    ],
    motion: [{ at: 0.14, until: 0.24, vx: 70, settle: true }],
    hits: [{ at: 0.2, until: 0.27, box: [-6, -66, 54, 2], power: 1.6, push: 40, launch: -140 }],
    cues: [slashAt(0.17, { radius: 54, from: -60, to: 120, width: 18 })],
  },
};

export const BASE_STANCES: Readonly<Record<string, MoveDef>> = {
  charge0: stanceMove("chargeA", [0.96, 1.04]),
  charge1: stanceMove("chargeA", [1.1, 0.92]),
  charge2: stanceMove("chargeB", [1.12, 0.9]),
  charge3: stanceMove("chargeB", [1.18, 0.86]),
};

export const BASE_RELEASES: Readonly<Record<string, MoveDef>> = {
  rise: {
    name: "Rising Cleave",
    button: "heavy",
    time: 0.5,
    cancel: 0.32,
    frames: [
      { at: 0, frame: "chargeA", squash: [0.92, 1.06] },
      { at: 0.04, frame: "upcutB", squash: [0.86, 1.18] },
      { at: 0.3, frame: "riseC", squash: [1.04, 0.97] },
    ],
    hits: [{ at: 0.05, until: 0.12, box: [-10, -86, 50, 4], power: 2.4, breaks: 1, launch: -320, push: 30 }],
    cues: [slashAt(0.03, { radius: 56, from: -80, to: 120, width: 22 }), dustAt(0.05, 5, 10)],
  },
  sweep: {
    name: "Great Sweep",
    button: "heavy",
    time: 0.62,
    cancel: 0.4,
    frames: [
      { at: 0, frame: "sweepA", squash: [0.94, 1.04] },
      { at: 0.08, frame: "sweepB", squash: [1.22, 0.88] },
      { at: 0.38, frame: "sweepC", squash: [0.97, 1.03] },
    ],
    hits: [{ at: 0.09, until: 0.18, box: [-64, -46, 68, 4], power: 3.3, breaks: 2, push: 200, around: true }],
    cues: [slashAt(0.07, { radius: 68, from: 200, to: -160, width: 24, squash: 0.4, life: 0.26 }), dustAt(0.1, 8)],
  },
  smash: {
    name: "Earthbreaker",
    button: "heavy",
    time: 0.8,
    cancel: 0.58,
    frames: [
      { at: 0, frame: "smashA", squash: [0.9, 1.12] },
      { at: 0.16, frame: "smashB", squash: [1.3, 0.76] },
      { at: 0.52, frame: "smashC", squash: [0.96, 1.04] },
    ],
    motion: [{ at: 0.1, until: 0.18, vx: 140, settle: true }],
    hits: [
      { at: 0.17, until: 0.22, box: [-8, -66, 72, 8], power: 6, breaks: 3, push: 150, launch: -220, weight: "crush" },
    ],
    cues: [slashAt(0.13, { radius: 70, from: 120, to: -70, width: 32, life: 0.24 }), doAt(0.18, earthbreak)],
  },
};

export const BASE_TOOLS: Readonly<Record<string, MoveDef>> = {
  roar: {
    name: "Roar",
    button: "core",
    time: 0.56,
    cancel: 0.4,
    always: true,
    safe: [0, 0.24],
    frames: [
      { at: 0, frame: "roar", squash: [1.08, 0.94] },
      { at: 0.14, frame: "roarB", squash: [1.12, 0.92] },
    ],
    cues: [doAt(0.1, roarBlast)],
  },
  quake: {
    name: "Quake Cleaver",
    button: "skill",
    energy: 40,
    time: 0.72,
    cancel: 0.5,
    frames: [
      { at: 0, frame: "quakeA", squash: [0.9, 1.1] },
      { at: 0.22, frame: "quakeB", squash: [1.26, 0.8] },
      { at: 0.48, frame: "quakeC", squash: [0.96, 1.04] },
    ],
    motion: [
      { at: 0, until: 0.12, vy: -150 },
      { at: 0.14, until: 0.22, vy: 420 },
    ],
    hits: [{ at: 0.23, until: 0.27, box: [-6, -50, 58, 6], power: 2.4, breaks: 1, push: 80 }],
    cues: [
      slashAt(0.19, { radius: 56, from: 110, to: -80, width: 26 }),
      bookAt(0.23, { book: "smash", ahead: 34, up: 6, size: 70, life: 0.26 }),
      doAt(0.24, quakeWave),
    ],
  },
  burst: {
    name: "World Splitter",
    button: "burst",
    time: 1.3,
    cancel: 1.2,
    gravity: 0.3,
    turns: false,
    always: true,
    safe: [0, 1.3],
    frames: WORLD_SPLITTER_FRAMES,
    motion: WORLD_SPLITTER_MOTION,
    cues: worldSplitterCues(),
  },
};
