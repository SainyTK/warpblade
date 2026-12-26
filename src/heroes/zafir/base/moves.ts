import { bookAt, doAt, dustAt, finishExecution, ghostAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { loopFrames } from "../shared/frames";
import { throwMoon } from "../shared/moon";
import { simoomCues } from "../shared/simoom";

export const WHIRL_SECONDS = 4;
const WHIRL_EVERY = 0.055;
const SPIN_CARRY = 640;

const spinRing = (at: number, radius: number, width: number, tilt: number) =>
  slashAt(at, { radius, from: 200, to: -160, width, squash: tilt });

export const DERVISH_SPINS: Readonly<Record<string, MoveDef>> = {
  spin1: {
    name: "Spin",
    button: "light",
    time: 0.36,
    link: 0.22,
    through: true,
    frames: [
      { at: 0, frame: "spin1a", squash: [0.94, 1.06] },
      { at: 0.045, frame: "spin1b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0, until: 0.14, vx: SPIN_CARRY, settle: true }],
    hits: [{ at: 0.06, until: 0.11, box: [-30, -34, 32, 2], power: 0.78, push: 30, around: true }],
    cues: [spinRing(0.04, 30, 12, 0.42)],
  },
  spin2: {
    name: "Rising spin",
    button: "light",
    time: 0.36,
    link: 0.22,
    through: true,
    frames: [
      { at: 0, frame: "spin2a", squash: [1.06, 0.94] },
      { at: 0.045, frame: "spin2b", squash: [0.9, 1.12] },
    ],
    motion: [{ at: 0, until: 0.14, vx: SPIN_CARRY, settle: true }],
    hits: [{ at: 0.06, until: 0.11, box: [-28, -46, 30, 2], power: 0.78, push: 30, around: true }],
    cues: [spinRing(0.04, 32, 12, 0.62)],
  },
  spinFar: {
    name: "Long spin",
    button: "light",
    time: 0.42,
    link: 0.28,
    through: true,
    frames: [
      { at: 0, frame: "spin1a", squash: [1.1, 0.92] },
      { at: 0.045, frame: "spin1b", squash: [1.22, 0.86] },
      { at: 0.13, frame: "spin2b", squash: [1.16, 0.9] },
    ],
    motion: [{ at: 0, until: 0.22, vx: SPIN_CARRY * 1.3, settle: true }],
    hits: [{ at: 0.06, until: 0.18, every: 0.1, box: [-32, -36, 34, 2], power: 0.78, push: 30, around: true }],
    cues: [spinRing(0.04, 34, 14, 0.4), spinRing(0.14, 34, 14, 0.5), dustAt(0.02, 5, -6), ...ghostAt(0.04, 0.12)],
  },
  turn: {
    name: "Reversal",
    button: "light",
    time: 0.38,
    link: 0.23,
    through: true,
    frames: [
      { at: 0, frame: "turnA", squash: [1.12, 0.9] },
      { at: 0.05, frame: "turnB", squash: [1.18, 0.88] },
    ],
    motion: [{ at: 0.01, until: 0.15, vx: SPIN_CARRY, settle: true }],
    hits: [{ at: 0.065, until: 0.12, box: [-34, -30, 38, 2], power: 1.15, push: 50, around: true }],
    cues: [spinRing(0.05, 36, 14, 0.34), dustAt(0.02, 4, -6)],
  },
  airSpin: {
    name: "Air spin",
    button: "light",
    time: 0.34,
    link: 0.2,
    gravity: 0.3,
    steer: 0.7,
    lands: true,
    frames: [
      { at: 0, frame: "airA", squash: [0.92, 1.06] },
      { at: 0.05, frame: "airB", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0, until: 0.06, vy: -50 }],
    hits: [{ at: 0.05, until: 0.12, box: [-28, -38, 30, 12], power: 0.9, push: 30, around: true }],
    cues: [spinRing(0.04, 30, 12, 0.5)],
  },
  bounce: {
    name: "Bounce",
    button: "light",
    time: 0.22,
    cancel: 0.07,
    always: true,
    frames: [{ at: 0, frame: "bounce", squash: [0.88, 1.14] }],
    motion: [{ at: 0, until: 0.2, vx: 120 }],
    cues: ghostAt(0, 0.08),
  },
};

export const DERVISH_HEAVIES: Readonly<Record<string, MoveDef>> = {
  kick: {
    name: "Turning kick",
    button: "heavy",
    needs: "floor",
    time: 0.42,
    cancel: 0.26,
    frames: [
      { at: 0, frame: "kickA", squash: [0.92, 1.07] },
      { at: 0.09, frame: "kickB", squash: [1.18, 0.9] },
    ],
    motion: [{ at: 0.05, until: 0.14, vx: 120, settle: true }],
    hits: [{ at: 0.11, until: 0.16, box: [-2, -42, 38, -2], power: 2, breaks: 1, push: 70 }],
    cues: [slashAt(0.09, { radius: 30, from: 160, to: -30, width: 16, squash: 0.7 }), dustAt(0.1, 3)],
  },
  airKick: {
    name: "Flying kick",
    button: "heavy",
    needs: "air",
    time: 0.4,
    cancel: 0.24,
    gravity: 0.4,
    frames: [
      { at: 0, frame: "airKickA", squash: [0.92, 1.07] },
      { at: 0.09, frame: "airKickB", squash: [1.18, 0.9] },
    ],
    motion: [{ at: 0.05, until: 0.16, vx: 160, vy: 60, settle: true }],
    hits: [{ at: 0.1, until: 0.17, box: [-2, -36, 38, 6], power: 1.8, breaks: 1, push: 110 }],
    cues: [slashAt(0.08, { radius: 30, from: 150, to: -50, width: 15, squash: 0.7 })],
  },
  whirl: {
    name: "Whirl",
    button: "heavy",
    time: WHIRL_SECONDS,
    cancel: 0.1,
    steer: 0.8,
    turns: false,
    gravity: 0.35,
    frames: loopFrames(["whirl1", "whirl2", "whirl3", "whirl4"], WHIRL_EVERY, 0, WHIRL_SECONDS),
    hits: [
      {
        at: 0.04,
        until: WHIRL_SECONDS,
        every: 0.12,
        box: [-44, -44, 44, 4],
        power: 1.15,
        breaks: 0.12,
        pull: 0,
        weight: "light",
        around: true,
      },
    ],
  },
  fling: {
    name: "Fling",
    button: "heavy",
    time: 0.5,
    cancel: 0.32,
    turns: false,
    frames: [
      { at: 0, frame: "flingA", squash: [0.9, 1.08] },
      { at: 0.11, frame: "flingB", squash: [1.24, 0.84] },
      { at: 0.34, frame: "flingC", squash: [1.08, 0.94] },
    ],
    motion: [{ at: 0.1, until: 0.2, vx: 220, settle: true }],
    hits: [{ at: 0.12, until: 0.17, box: [-6, -46, 50, 4], power: 2.6, breaks: 1, push: 170 }],
    cues: [
      slashAt(0.1, { radius: 46, from: 150, to: -70, width: 22, life: 0.22 }),
      bookAt(0.12, { book: "crescent", ahead: 30, size: 64, life: 0.2 }),
      dustAt(0.12, 6, 16),
    ],
  },
};

export const DERVISH_CORE: Readonly<Record<string, MoveDef>> = {
  vault: {
    name: "Vault",
    button: "core",
    time: 0.7,
    lands: true,
    cancel: 0.36,
    gravity: 1,
    always: true,
    safe: [0.04, 0.4],
    frames: [
      { at: 0, frame: "vaultA", squash: [1.12, 0.88] },
      { at: 0.06, frame: "vault", squash: [0.9, 1.12] },
      { at: 0.42, frame: "vaultLand", squash: [1.14, 0.88] },
    ],
    motion: [{ at: 0.05, until: 0.07, vy: -275 }],
    cues: [dustAt(0.05, 4), ...ghostAt(0.12, 0.2, 0.28)],
  },
  evade: {
    name: "Cartwheel",
    button: "evade",
    time: 0.32,
    cancel: 0.22,
    gravity: 0,
    always: true,
    safe: [0, 0.22],
    frames: [
      { at: 0, frame: "evade", squash: [1.1, 0.9] },
      { at: 0.12, frame: "cart2", squash: [0.94, 1.06] },
    ],
    motion: [{ at: 0, until: 0.22, vx: 300 }],
    cues: [...ghostAt(0.04, 0.12), dustAt(0, 3)],
  },
  moon: {
    name: "Returning Moon",
    button: "skill",
    energy: 40,
    time: 0.4,
    cancel: 0.22,
    gravity: 0.3,
    always: true,
    frames: [
      { at: 0, frame: "moonA", squash: [0.92, 1.07] },
      { at: 0.1, frame: "moonB", squash: [1.16, 0.9] },
    ],
    cues: [doAt(0.1, throwMoon)],
  },
  burst: {
    name: "Simoom",
    button: "burst",
    time: 1.7,
    cancel: 1.6,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 1.7],
    frames: [
      { at: 0, frame: "burstA", squash: [0.9, 1.12] },
      ...loopFrames(["burstB", "whirl2", "whirl3", "whirl1"], 0.06, 0.3, 1.38),
      { at: 1.38, frame: "burstC", squash: [1.24, 0.84] },
    ],
    cues: simoomCues(),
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
      { at: 0.24, frame: "executeB", squash: [1.3, 0.78] },
    ],
    motion: [
      { at: 0, until: 0.14, vy: -260, settle: true },
      { at: 0.2, until: 0.3, vx: 140, vy: 420 },
    ],
    cues: [
      ...ghostAt(0.02, 0.08, 0.14, 0.2),
      slashAt(0.06, { radius: 34, from: 0, to: 360, width: 12, squash: 0.5 }),
      slashAt(0.22, { radius: 54, from: 160, to: -80, width: 28, life: 0.26 }),
      doAt(0.28, finishExecution),
      dustAt(0.28, 10, 14),
    ],
  },
};
