import { bookAt, doAt, dustAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { stanceMove } from "../shared/stance";
import { WORLD_SPLITTER_FRAMES, WORLD_SPLITTER_MOTION, worldSplitterCues } from "../shared/worldSplitter";
import { aftershocks } from "./aftershocks";
import { fault, heave, releaseWave } from "./blows";
import { roarSlabs } from "./slabPlay";

export const EARTH_SWINGS: Readonly<Record<string, MoveDef>> = {
  pound1: {
    name: "Stone Hammer",
    button: "light",
    time: 0.58,
    link: 0.38,
    frames: [
      { at: 0, frame: "pound1a", squash: [0.92, 1.08] },
      { at: 0.18, frame: "pound1b", squash: [1.2, 0.84] },
    ],
    hits: [{ at: 0.21, until: 0.26, box: [-4, -40, 54, 4], power: 1.4, push: 30 }],
    cues: [
      slashAt(0.17, { radius: 48, from: 100, to: -70, width: 20 }),
      bookAt(0.21, { book: "dust", ahead: 44, up: 2, size: 30, life: 0.24 }),
      dustAt(0.21, 4, 44),
    ],
  },
  pound2: {
    name: "Floor Rake",
    button: "light",
    time: 0.6,
    link: 0.4,
    frames: [
      { at: 0, frame: "pound2a", squash: [0.95, 1.04] },
      { at: 0.18, frame: "pound2b", squash: [1.18, 0.88] },
    ],
    motion: [{ at: 0.16, until: 0.26, vx: 90, settle: true }],
    hits: [{ at: 0.21, until: 0.28, box: [-12, -26, 60, 2], power: 1.5, push: 60, stun: 0.3 }],
    cues: [slashAt(0.17, { radius: 52, from: -100, to: 10, width: 16, squash: 0.45 }), dustAt(0.22, 6, 30)],
  },
};

export const EARTH_STANCES: Readonly<Record<string, MoveDef>> = {
  brace0: stanceMove("braceA", [0.96, 1.04]),
  brace1: stanceMove("braceA", [1.1, 0.92]),
  brace2: stanceMove("braceB", [1.12, 0.9]),
  brace3: stanceMove("braceB", [1.18, 0.86]),
  brace4: stanceMove("braceB", [1.28, 0.78]),
};

export const EARTH_RELEASES: Readonly<Record<string, MoveDef>> = {
  stomp: {
    name: "Stomp",
    button: "heavy",
    time: 0.5,
    cancel: 0.32,
    frames: [
      { at: 0, frame: "stompA", squash: [0.92, 1.06] },
      { at: 0.04, frame: "stompB", squash: [1.22, 0.84] },
    ],
    hits: [{ at: 0.05, until: 0.1, box: [-6, -42, 46, 4], power: 2.2, breaks: 1, push: 80 }],
    cues: [
      slashAt(0.03, { radius: 46, from: 110, to: -80, width: 20 }),
      doAt(0.06, (run) => releaseWave(1, run)),
      dustAt(0.06, 6, 20),
    ],
  },
  rend: {
    name: "Rending Drag",
    button: "heavy",
    time: 0.6,
    cancel: 0.4,
    frames: [
      { at: 0, frame: "rendA", squash: [0.94, 1.04] },
      { at: 0.08, frame: "rendB", squash: [0.9, 1.14] },
      { at: 0.36, frame: "rendC", squash: [0.97, 1.03] },
    ],
    hits: [{ at: 0.09, until: 0.16, box: [-8, -62, 56, 4], power: 3, breaks: 2, launch: -220, push: 40 }],
    cues: [
      slashAt(0.07, { radius: 58, from: -120, to: 70, width: 24 }),
      doAt(0.1, (run) => releaseWave(2, run)),
      dustAt(0.1, 8, 26),
    ],
  },
  fault: {
    name: "Fault Line",
    button: "heavy",
    time: 0.82,
    cancel: 0.58,
    frames: [
      { at: 0, frame: "faultA", squash: [0.9, 1.12] },
      { at: 0.16, frame: "faultB", squash: [1.3, 0.76] },
      { at: 0.52, frame: "faultC", squash: [0.95, 1.05] },
    ],
    motion: [{ at: 0.1, until: 0.18, vx: 120, settle: true }],
    hits: [{ at: 0.17, until: 0.22, box: [-8, -62, 68, 8], power: 5.5, breaks: 3, push: 140, weight: "crush" }],
    cues: [
      slashAt(0.13, { radius: 66, from: 120, to: -80, width: 32, life: 0.24 }),
      doAt(0.18, (run) => fault(run)),
      doAt(0.18, (run) => releaseWave(3, run)),
    ],
  },
  cataclysm: {
    name: "Cataclysm",
    button: "heavy",
    time: 0.94,
    cancel: 0.66,
    armor: [0, 0.3],
    frames: [
      { at: 0, frame: "faultA", squash: [0.86, 1.18] },
      { at: 0.2, frame: "faultB", squash: [1.4, 0.7] },
      { at: 0.62, frame: "faultC", squash: [0.94, 1.06] },
    ],
    motion: [{ at: 0.12, until: 0.22, vx: 160, settle: true }],
    hits: [{ at: 0.21, until: 0.27, box: [-20, -78, 88, 8], power: 10, breaks: 5, push: 200, weight: "crush" }],
    cues: [
      slashAt(0.16, { radius: 84, from: 130, to: -90, width: 42, life: 0.3 }),
      doAt(0.22, (run) => fault(run, 4)),
      doAt(0.22, (run) => releaseWave(4, run)),
    ],
  },
};

export const EARTH_TOOLS: Readonly<Record<string, MoveDef>> = {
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
    cues: [doAt(0.1, roarSlabs)],
  },
  heave: {
    name: "Upheaval",
    button: "skill",
    energy: 40,
    time: 0.64,
    cancel: 0.44,
    frames: [
      { at: 0, frame: "heaveA", squash: [0.9, 1.1] },
      { at: 0.18, frame: "heaveB", squash: [1.24, 0.82] },
    ],
    hits: [{ at: 0.19, until: 0.23, box: [-6, -40, 40, 6], power: 1.6, breaks: 1, push: 60 }],
    cues: [bookAt(0.19, { book: "smash", ahead: 24, up: 4, size: 56, life: 0.24 }), doAt(0.2, heave)],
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
    cues: worldSplitterCues(aftershocks),
  },
};
