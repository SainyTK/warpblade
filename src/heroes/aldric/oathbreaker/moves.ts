import { bookAt, doAt, dustAt, ghostAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { airMoves, executeMove } from "../shared/moves";
import { castChains } from "./chains";
import { quake } from "./quake";
import { savageSlashAt } from "./savage";
import { openVerdict, roar } from "./verdict";

const HELD = 60;

const STRING: Readonly<Record<string, MoveDef>> = {
  cut1: {
    name: "Savage cut",
    button: "light",
    time: 0.34,
    link: 0.18,
    frames: [
      { at: 0, frame: "cut1a", squash: [0.94, 1.06] },
      { at: 0.06, frame: "cut1b", squash: [1.16, 0.9] },
    ],
    motion: [{ at: 0.02, until: 0.11, vx: 120, settle: true }],
    hits: [{ at: 0.07, until: 0.11, box: [-2, -40, 36, 2], power: 1, push: 40 }],
    cues: [savageSlashAt(0.055, { radius: 32, from: 150, to: -60, width: 15 })],
  },
  cut2: {
    name: "Savage cut",
    button: "light",
    time: 0.36,
    link: 0.19,
    frames: [
      { at: 0, frame: "cut2a", squash: [0.95, 1.05] },
      { at: 0.07, frame: "cut2b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.12, vx: 120, settle: true }],
    hits: [{ at: 0.08, until: 0.12, box: [-4, -44, 38, 2], power: 1.05, push: 45 }],
    cues: [savageSlashAt(0.065, { radius: 34, from: -60, to: 150, width: 15 })],
  },
  cut3: {
    name: "Sweeping cut",
    button: "light",
    time: 0.44,
    link: 0.26,
    frames: [
      { at: 0, frame: "cut3a", squash: [0.93, 1.06] },
      { at: 0.09, frame: "cut3b", squash: [1.18, 0.88] },
    ],
    motion: [{ at: 0.04, until: 0.16, vx: 160, settle: true }],
    hits: [{ at: 0.1, until: 0.16, box: [-10, -34, 42, 2], power: 1.25, push: 70 }],
    cues: [savageSlashAt(0.08, { radius: 38, from: 190, to: -20, width: 16, squash: 0.5 }), dustAt(0.1, 4)],
  },
  cut4: {
    name: "Wrath cleave",
    button: "light",
    time: 0.52,
    link: 0.34,
    frames: [
      { at: 0, frame: "cut4a", squash: [0.9, 1.1] },
      { at: 0.13, frame: "cut4b", squash: [1.26, 0.82] },
    ],
    motion: [{ at: 0.1, until: 0.2, vx: 220, settle: true }],
    hits: [{ at: 0.14, until: 0.2, box: [-4, -60, 46, 4], power: 1.8, push: 140 }],
    cues: [
      savageSlashAt(0.12, { radius: 44, from: 170, to: -80, width: 22 }),
      bookAt(0.14, { book: "flame", ahead: 30, up: 6, size: 40, life: 0.2 }),
      dustAt(0.14, 7, 24),
    ],
  },
};

const HEAVY: Readonly<Record<string, MoveDef>> = {
  cleave: {
    name: "Cleave",
    button: "heavy",
    time: 0.5,
    cancel: 0.36,
    frames: [
      { at: 0, frame: "cleaveA", squash: [0.9, 1.1] },
      { at: 0.16, frame: "cleaveB", squash: [1.24, 0.82] },
    ],
    motion: [{ at: 0.14, until: 0.22, vx: 140, settle: true }],
    hits: [{ at: 0.18, until: 0.23, box: [-4, -52, 42, 4], power: 2.3, breaks: 1, push: 120 }],
    cues: [savageSlashAt(0.15, { radius: 42, from: 160, to: -70, width: 20 }), dustAt(0.18, 6, 22)],
  },
  quake: {
    name: "Wrath Quake",
    button: "heavy",
    needs: "floor",
    time: 0.56,
    cancel: 0.42,
    turns: false,
    armor: [0, 0.22],
    frames: [
      { at: 0, frame: "quakeA", squash: [0.9, 1.12] },
      { at: 0.2, frame: "quakeB", squash: [1.3, 0.78] },
    ],
    cues: [doAt(0.2, quake), dustAt(0.2, 12)],
  },
};

const CORE: Readonly<Record<string, MoveDef>> = {
  bear: {
    name: "Bear it",
    button: "core",
    time: HELD,
    cancel: 0.06,
    link: HELD,
    steer: 1,
    turns: false,
    always: true,
    frames: [{ at: 0, frame: "bear", squash: [1.1, 0.92] }],
  },
  defy: {
    name: "Defiance",
    button: "core",
    time: 0.34,
    cancel: 0.16,
    link: 0.16,
    turns: false,
    always: true,
    safe: [0, 0.24],
    frames: [{ at: 0, frame: "defy", squash: [1.24, 0.84] }],
    hits: [{ at: 0.02, until: 0.08, box: [-24, -44, 30, 2], power: 1.3, breaks: 0, push: 220, around: true }],
    cues: [bookAt(0.01, { book: "flame", up: 20, size: 54, life: 0.2 }), dustAt(0.02, 6)],
  },
  rush: {
    name: "Shoulder rush",
    button: "evade",
    time: 0.34,
    cancel: 0.28,
    through: true,
    always: true,
    frames: [{ at: 0, frame: "evade", squash: [1.2, 0.86] }],
    motion: [{ at: 0, until: 0.24, vx: 400 }],
    hits: [{ at: 0.02, until: 0.24, box: [0, -38, 22, 0], power: 0.8, push: 160 }],
    cues: [dustAt(0, 5), dustAt(0.12, 4), ...ghostAt(0.04, 0.12, 0.2)],
  },
  rushLong: {
    name: "Shoulder rush",
    button: "evade",
    time: 0.44,
    cancel: 0.38,
    through: true,
    always: true,
    frames: [{ at: 0, frame: "evade", squash: [1.2, 0.86] }],
    motion: [{ at: 0, until: 0.34, vx: 410 }],
    hits: [{ at: 0.02, until: 0.34, box: [0, -38, 22, 0], power: 0.8, push: 160 }],
    cues: [dustAt(0, 5), dustAt(0.14, 4), dustAt(0.26, 4), ...ghostAt(0.04, 0.14, 0.24)],
  },
  chains: {
    name: "Chains of Oath",
    button: "skill",
    energy: 40,
    time: 0.5,
    cancel: 0.34,
    frames: [
      { at: 0, frame: "chainA", squash: [0.92, 1.08] },
      { at: 0.14, frame: "chainB", squash: [1.18, 0.88] },
    ],
    cues: [doAt(0.14, castChains)],
  },
  verdict: {
    name: "Black Verdict",
    button: "burst",
    time: 0.7,
    cancel: 0.56,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 0.7],
    frames: [
      { at: 0, frame: "verdictA", squash: [0.9, 1.12] },
      { at: 0.28, frame: "verdictB", squash: [1.24, 0.84] },
    ],
    cues: [doAt(0.02, openVerdict), doAt(0.28, roar), dustAt(0.28, 12)],
  },
};

export const OATHBREAKER_MOVES: Readonly<Record<string, MoveDef>> = {
  ...STRING,
  ...HEAVY,
  ...CORE,
  ...airMoves("cleaveA"),
  execute: executeMove,
};
