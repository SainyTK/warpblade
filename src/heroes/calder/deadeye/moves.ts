import { bookAt, buttonHeld, doAt, dustAt, finishExecution, ghostAt, shakeAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { loadRounds } from "../shared/rounds";
import { tossCoin } from "./coin";
import { crossBehind } from "./crossfire";
import { highNoonCues } from "./highNoon";
import { pistolAhead, pistolDown } from "./pistol";

const FIRE_AT = 0.025;
const SPIN_LOADED = 0.4;
const SPIN_ROUNDS = 4;

const gunCut = doAt(0.05, () => {
  if (buttonHeld("core")) {
    pistolAhead();
  }
});

const cut = (name: string, a: string, b: string, from: number, to: number, power: number): MoveDef => ({
  name,
  button: "light",
  time: 0.28,
  link: 0.15,
  frames: [
    { at: 0, frame: a, squash: [0.95, 1.05] },
    { at: 0.04, frame: b, squash: [1.12, 0.93] },
  ],
  motion: [{ at: 0.02, until: 0.1, vx: 140, settle: true }],
  hits: [{ at: 0.06, until: 0.1, box: [-4, -36, 36, 2], power, push: 34 }],
  cues: [slashAt(0.04, { radius: 28, from, to, width: 8, life: 0.1 }), gunCut],
});

export const DEADEYE_MOVES: Readonly<Record<string, MoveDef>> = {
  cut1: cut("Slash", "cut1a", "cut1b", 115, -45, 0.6),
  cut2: cut("Back slash", "cut2a", "cut2b", -40, 120, 0.62),
  cut3: cut("Low slash", "cut3a", "cut3b", 20, -80, 0.66),
  cut4: {
    name: "Gun spin",
    button: "light",
    time: 0.38,
    link: 0.22,
    frames: [
      { at: 0, frame: "cut4a", squash: [0.94, 1.06] },
      { at: 0.06, frame: "cut4b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.14, vx: 150, settle: true }],
    hits: [{ at: 0.08, until: 0.14, box: [-30, -34, 38, 2], power: 0.82, push: 60, around: true }],
    cues: [slashAt(0.06, { radius: 32, from: 210, to: -150, width: 9, squash: 0.45, life: 0.12 }), gunCut],
  },
  air1: { ...cut("Air slash", "air1a", "air1b", 120, -70, 0.62), gravity: 0.25, steer: 0.6, lands: true },
  air2: { ...cut("Air back slash", "air1a", "air2b", -60, 130, 0.66), gravity: 0.25, steer: 0.6, lands: true },
  crossed: {
    name: "Crossed Guns",
    button: "heavy",
    time: 0.48,
    cancel: 0.3,
    gravity: 0.4,
    frames: [
      { at: 0, frame: "crossA", squash: [0.92, 1.07] },
      { at: 0.12, frame: "crossB", squash: [1.2, 0.88] },
    ],
    motion: [{ at: 0.08, until: 0.18, vx: 180, settle: true }],
    hits: [{ at: 0.13, until: 0.17, box: [-4, -38, 40, 2], power: 1.9, breaks: 1, launch: -280, push: 20 }],
    cues: [
      bookAt(0.125, { book: "muzzle", ahead: 30, size: 34, life: 0.1 }),
      doAt(0.13, crossBehind),
      dustAt(0.13, 4, 8),
    ],
  },
  whip: {
    name: "Pistol Whip",
    button: "heavy",
    time: 0.44,
    cancel: 0.28,
    gravity: 0.4,
    frames: [
      { at: 0, frame: "crossA", squash: [0.93, 1.06] },
      { at: 0.12, frame: "whip", squash: [1.14, 0.9] },
    ],
    motion: [{ at: 0.08, until: 0.16, vx: 140, settle: true }],
    hits: [{ at: 0.13, until: 0.17, box: [-4, -38, 30, 2], power: 1.1, breaks: 1, push: 80 }],
    cues: [bookAt(0.13, { book: "burst", ahead: 22, size: 20, life: 0.1 })],
  },
  draw: {
    name: "Quick Draw",
    button: "core",
    time: 0.22,
    cancel: 0.08,
    link: 0.12,
    gravity: 0.4,
    always: true,
    frames: [{ at: 0, frame: "draw", squash: [1.1, 0.93] }],
    cues: [doAt(FIRE_AT, pistolAhead)],
  },
  fan: {
    name: "Quick Draw",
    button: "core",
    time: 0.26,
    cancel: 0.14,
    link: 0.16,
    gravity: 0.4,
    always: true,
    frames: [
      { at: 0, frame: "draw", squash: [1.1, 0.93] },
      { at: 0.1, frame: "draw", squash: [1.08, 0.94] },
    ],
    cues: [doAt(FIRE_AT, pistolAhead), doAt(0.11, pistolAhead)],
  },
  drawDown: {
    name: "Shot down",
    button: "core",
    needs: "air",
    time: 0.28,
    cancel: 0.1,
    link: 0.14,
    always: true,
    frames: [{ at: 0, frame: "drawDown", squash: [0.9, 1.12] }],
    motion: [{ at: FIRE_AT, until: 0.08, vy: -270 }],
    cues: [doAt(FIRE_AT, pistolDown)],
  },
  spin: {
    name: "Spin Reload",
    button: "core",
    time: 0.5,
    cancel: 0.42,
    steer: 0.5,
    always: true,
    frames: [{ at: 0, frame: "reload", squash: [0.95, 1.05] }],
    cues: [doAt(SPIN_LOADED, () => loadRounds(SPIN_ROUNDS))],
  },
  evade: {
    name: "Slide",
    button: "evade",
    time: 0.34,
    cancel: 0.22,
    turns: false,
    always: true,
    safe: [0, 0.2],
    frames: [{ at: 0, frame: "evade", squash: [1.2, 0.86], dx: 4 }],
    motion: [{ at: 0, until: 0.2, vx: 330, settle: true }],
    cues: [dustAt(0, 4), dustAt(0.12, 3)],
  },
  slideBack: {
    name: "Slide",
    button: "evade",
    time: 0.34,
    cancel: 0.22,
    turns: false,
    always: true,
    safe: [0, 0.2],
    frames: [{ at: 0, frame: "evade", squash: [1.2, 0.86] }],
    motion: [{ at: 0, until: 0.2, vx: -330, settle: true }],
    cues: [dustAt(0, 4), dustAt(0.12, 3)],
  },
  coin: {
    name: "Coin Toss",
    button: "skill",
    energy: 30,
    time: 0.3,
    cancel: 0.14,
    gravity: 0.5,
    always: true,
    frames: [{ at: 0, frame: "coinToss", squash: [0.94, 1.06] }],
    cues: [doAt(0.08, tossCoin)],
  },
  burst: {
    name: "High Noon",
    button: "burst",
    time: 1.36,
    cancel: 1.3,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 1.36],
    frames: [
      { at: 0, frame: "burstA", squash: [0.92, 1.1] },
      { at: 0.98, frame: "burstB", squash: [1.22, 0.86] },
    ],
    cues: highNoonCues(),
  },
  execute: {
    name: "Execution",
    button: "heavy",
    kind: "execute",
    time: 0.6,
    cancel: 0.46,
    gravity: 0,
    turns: false,
    always: true,
    frames: [
      { at: 0, frame: "executeA", squash: [0.9, 1.1] },
      { at: 0.22, frame: "executeB", squash: [1.24, 0.84] },
    ],
    motion: [{ at: 0, until: 0.12, vx: 220, settle: true }],
    cues: [
      ...ghostAt(0.02, 0.08),
      bookAt(0.25, { book: "muzzle", ahead: 26, size: 40, life: 0.12 }),
      bookAt(0.3, { book: "muzzle", ahead: 26, up: 22, size: 40, life: 0.12 }),
      doAt(0.3, finishExecution),
      shakeAt(0.3, 0.1, 2),
    ],
  },
};
