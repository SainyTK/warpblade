import { bookAt, doAt, dustAt, ghostAt, slashAt } from "../../../combat";
import type { HitSpec, MoveDef } from "../../../types/moves";
import { stanceMove } from "../shared/stance";
import { bloodRoar, redWorld } from "./rites";

export const BLOOD_CRAWL = 0.5;
const WHIRL_EVERY = 0.12;
const WHIRL_FRAMES = ["whirlA", "whirlB", "whirlC"] as const;

const whirlHit = (from: number, until: number): HitSpec => ({
  at: from,
  until,
  every: WHIRL_EVERY,
  box: [-52, -46, 52, 4],
  power: 1.7,
  breaks: 1,
  push: 50,
  around: true,
});

const whirlMove = (spins: number): MoveDef => {
  const turn = 0.24;
  const frames = Array.from({ length: spins * 3 }, (_, i) => ({
    at: 0.04 + i * (turn / 3),
    frame: WHIRL_FRAMES[i % 3],
    squash: [1.12, 0.9] as const,
  }));
  const end = 0.08 + spins * turn;
  return {
    name: spins > 2 ? "Long Blood Whirl" : "Blood Whirl",
    button: "heavy",
    time: end + 0.14,
    cancel: end,
    steer: 0.3,
    frames: [{ at: 0, frame: "crouchB", squash: [0.92, 1.06] }, ...frames],
    hits: [whirlHit(0.06, end)],
    cues: Array.from({ length: spins }, (_, i) =>
      slashAt(0.05 + i * turn, { radius: 56, from: 200, to: -160, width: 20, squash: 0.36, life: 0.2 }),
    ),
  };
};

export const BLOOD_SWINGS: Readonly<Record<string, MoveDef>> = {
  gash1: {
    name: "Saw Cut",
    button: "light",
    time: 0.34,
    link: 0.2,
    frames: [
      { at: 0, frame: "gash1a", squash: [0.95, 1.05] },
      { at: 0.05, frame: "gash1b", squash: [1.14, 0.9] },
    ],
    motion: [{ at: 0.02, until: 0.1, vx: 120, settle: true }],
    hits: [{ at: 0.07, until: 0.11, box: [-4, -40, 50, 4], power: 0.7, push: 40 }],
    cues: [slashAt(0.05, { radius: 44, from: 130, to: -60, width: 14 })],
  },
  gash2: {
    name: "Back Saw",
    button: "light",
    time: 0.36,
    link: 0.21,
    frames: [
      { at: 0, frame: "gash2a", squash: [0.95, 1.05] },
      { at: 0.05, frame: "gash2b", squash: [1.12, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.1, vx: 120, settle: true }],
    hits: [{ at: 0.07, until: 0.11, box: [-4, -44, 50, 4], power: 0.75, push: 45 }],
    cues: [slashAt(0.05, { radius: 44, from: -70, to: 130, width: 14 })],
  },
};

export const BLOOD_STANCES: Readonly<Record<string, MoveDef>> = {
  crouch0: stanceMove("crouchA", [0.96, 1.04], BLOOD_CRAWL),
  crouch1: stanceMove("crouchA", [1.1, 0.92], BLOOD_CRAWL),
  crouch2: stanceMove("crouchB", [1.12, 0.9], BLOOD_CRAWL),
  crouch3: stanceMove("crouchB", [1.18, 0.86], BLOOD_CRAWL),
};

export const BLOOD_RELEASES: Readonly<Record<string, MoveDef>> = {
  rip: {
    name: "Rip",
    button: "heavy",
    time: 0.42,
    cancel: 0.26,
    frames: [
      { at: 0, frame: "crouchA", squash: [0.92, 1.06] },
      { at: 0.03, frame: "ripB", squash: [0.86, 1.18] },
      { at: 0.24, frame: "ripC", squash: [1.04, 0.97] },
    ],
    hits: [{ at: 0.04, until: 0.1, box: [-8, -82, 46, 4], power: 2.5, breaks: 1, launch: -300, push: 30 }],
    cues: [slashAt(0.02, { radius: 52, from: -90, to: 120, width: 20 })],
  },
  maul: {
    name: "Maul",
    button: "heavy",
    time: 0.56,
    cancel: 0.38,
    frames: [
      { at: 0, frame: "maulA", squash: [0.9, 1.1] },
      { at: 0.08, frame: "maulB", squash: [1.26, 0.8] },
      { at: 0.34, frame: "maulC", squash: [0.96, 1.04] },
    ],
    motion: [{ at: 0.04, until: 0.12, vx: 180, settle: true }],
    hits: [{ at: 0.09, until: 0.14, box: [-6, -58, 60, 6], power: 4.6, breaks: 3, push: 130, weight: "crush" }],
    cues: [
      slashAt(0.07, { radius: 60, from: 120, to: -80, width: 28 }),
      bookAt(0.09, { book: "smash", ahead: 40, up: 6, size: 64, life: 0.22 }),
      dustAt(0.09, 6, 34),
    ],
  },
  whirl: whirlMove(2),
  whirlLong: whirlMove(4),
  cyclone: {
    name: "Red Cyclone",
    button: "heavy",
    time: 0.24,
    cancel: 0.04,
    steer: 0.5,
    always: true,
    frames: WHIRL_FRAMES.map((frame, i) => ({ at: i * 0.08, frame, squash: [1.12, 0.9] as const })),
    hits: [{ ...whirlHit(0, 0.23), power: 0.8, breaks: 0.3, push: 20 }],
    cues: [slashAt(0.01, { radius: 56, from: 200, to: -160, width: 20, squash: 0.36, life: 0.2 })],
  },
};

export const BLOOD_TOOLS: Readonly<Record<string, MoveDef>> = {
  evade: {
    name: "Lunge",
    button: "evade",
    time: 0.36,
    cancel: 0.26,
    always: true,
    safe: [0, 0.12],
    frames: [
      { at: 0, frame: "lungeA", squash: [0.9, 1.06] },
      { at: 0.05, frame: "lungeB", squash: [1.24, 0.84] },
      { at: 0.22, frame: "lungeC", squash: [0.96, 1.04] },
    ],
    motion: [{ at: 0, until: 0.2, vx: 400, settle: true }],
    hits: [{ at: 0.05, until: 0.16, box: [-4, -38, 40, 2], power: 0.9, push: 60 }],
    cues: [...ghostAt(0.02, 0.08), slashAt(0.05, { radius: 40, from: 40, to: -30, width: 12, squash: 0.5 })],
  },
  evadeFar: {
    name: "Wolf Lunge",
    button: "evade",
    time: 0.4,
    cancel: 0.3,
    always: true,
    safe: [0, 0.14],
    frames: [
      { at: 0, frame: "lungeA", squash: [0.9, 1.06] },
      { at: 0.05, frame: "lungeB", squash: [1.28, 0.82] },
      { at: 0.26, frame: "lungeC", squash: [0.96, 1.04] },
    ],
    motion: [{ at: 0, until: 0.24, vx: 520, settle: true }],
    hits: [{ at: 0.05, until: 0.2, box: [-4, -38, 40, 2], power: 0.9, push: 60 }],
    cues: [...ghostAt(0.02, 0.08, 0.14), slashAt(0.05, { radius: 40, from: 40, to: -30, width: 12, squash: 0.5 })],
  },
  howl: {
    name: "Blood Roar",
    button: "core",
    time: 0.5,
    cancel: 0.34,
    always: true,
    safe: [0, 0.2],
    frames: [{ at: 0, frame: "howl", squash: [1.1, 0.92] }],
    cues: [doAt(0.08, bloodRoar)],
  },
  rend: {
    name: "Rend",
    button: "skill",
    energy: 40,
    time: 0.62,
    cancel: 0.46,
    gravity: 0.6,
    frames: [
      { at: 0, frame: "rendA", squash: [0.9, 1.1] },
      { at: 0.3, frame: "rendB", squash: [1.28, 0.78] },
    ],
    motion: [
      { at: 0, until: 0.18, vx: 240, vy: -320 },
      { at: 0.2, until: 0.32, vx: 200, vy: 560 },
    ],
    hits: [
      { at: 0.06, until: 0.2, box: [-10, -72, 40, 0], power: 1.6, launch: -200, push: 30 },
      { at: 0.3, until: 0.36, box: [-40, -32, 52, 6], power: 3, breaks: 2, push: 150, around: true },
    ],
    cues: [slashAt(0.27, { radius: 58, from: 140, to: -90, width: 26 }), dustAt(0.32, 8)],
  },
  rendFar: {
    name: "Long Rend",
    button: "skill",
    energy: 40,
    time: 0.66,
    cancel: 0.5,
    gravity: 0.6,
    frames: [
      { at: 0, frame: "rendA", squash: [0.9, 1.1] },
      { at: 0.32, frame: "rendB", squash: [1.28, 0.78] },
    ],
    motion: [
      { at: 0, until: 0.2, vx: 480, vy: -320 },
      { at: 0.22, until: 0.34, vx: 400, vy: 560 },
    ],
    hits: [
      { at: 0.06, until: 0.22, box: [-10, -72, 40, 0], power: 1.6, launch: -200, push: 30 },
      { at: 0.32, until: 0.38, box: [-40, -32, 52, 6], power: 3, breaks: 2, push: 150, around: true },
    ],
    cues: [slashAt(0.29, { radius: 58, from: 140, to: -90, width: 26 }), dustAt(0.34, 8)],
  },
  burst: {
    name: "Red World",
    button: "burst",
    time: 1,
    cancel: 0.9,
    turns: false,
    always: true,
    safe: [0, 1],
    frames: [
      { at: 0, frame: "redA", squash: [0.9, 1.12] },
      { at: 0.36, frame: "redB", squash: [1.3, 0.78] },
    ],
    cues: redWorld(),
  },
};
