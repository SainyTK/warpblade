import { doAt, dustAt, finishExecution, ghostAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { KAEL_AIR, KAEL_CORE, KAEL_HEAVIES } from "../base/moves";
import { breakGround } from "../shared/common";

const BREAKER_AT = 0.31;
const { palm1: _first, palm2: _second, palmHeavy: _heavy, ...CORE } = KAEL_CORE;

const cross = (at: number, radius: number, width: number) => [
  slashAt(at, { radius, from: 120, to: -50, width }),
  slashAt(at + 0.03, { radius: radius * 0.92, from: -60, to: 105, width: width * 0.85 }),
];

const RIFT_STRINGS: Readonly<Record<string, MoveDef>> = {
  cut1: {
    name: "Double cut",
    button: "light",
    time: 0.32,
    link: 0.16,
    frames: [
      { at: 0, frame: "cut1a", squash: [0.95, 1.05] },
      { at: 0.045, frame: "cut1b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.01, until: 0.11, vx: 160, settle: true }],
    hits: [{ at: 0.06, until: 0.12, every: 0.05, box: [-6, -36, 40, 2], power: 0.6, push: 35 }],
    cues: cross(0.04, 31, 11),
  },
  cut2: {
    name: "Scissor",
    button: "light",
    time: 0.32,
    link: 0.16,
    frames: [
      { at: 0, frame: "cut2a", squash: [0.95, 1.05] },
      { at: 0.045, frame: "cut2b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.01, until: 0.11, vx: 160, settle: true }],
    hits: [{ at: 0.06, until: 0.12, every: 0.05, box: [-6, -38, 42, 2], power: 0.62, push: 40 }],
    cues: cross(0.04, 33, 11),
  },
  cut3: {
    name: "Whirl",
    button: "light",
    time: 0.4,
    link: 0.22,
    frames: [
      { at: 0, frame: "cut3a", squash: [0.94, 1.05] },
      { at: 0.1, frame: "cut3b", squash: [1.12, 0.93] },
    ],
    motion: [{ at: 0.01, until: 0.2, vx: 200, settle: true }],
    hits: [{ at: 0.06, until: 0.2, every: 0.07, box: [-36, -34, 38, 2], power: 0.55, push: 40, around: true }],
    cues: [
      slashAt(0.04, { radius: 37, from: 200, to: -160, width: 13, squash: 0.45 }),
      slashAt(0.12, { radius: 35, from: -20, to: 340, width: 12, squash: 0.45 }),
    ],
  },
  cut4: {
    name: "Twin fangs",
    button: "light",
    time: 0.46,
    link: 0.3,
    frames: [
      { at: 0, frame: "cut4a", squash: [0.9, 1.07] },
      { at: 0.1, frame: "cut4b", squash: [1.2, 0.88] },
    ],
    motion: [{ at: 0.08, until: 0.18, vx: 300, settle: true }],
    hits: [{ at: 0.11, until: 0.17, box: [0, -34, 54, 0], power: 1.6, push: 130 }],
    cues: [...cross(0.09, 42, 16), dustAt(0.1)],
  },
  cleave: {
    ...KAEL_HEAVIES.cleave,
    name: "Twin cleave",
    time: 0.56,
    cancel: 0.34,
    hits: [{ at: 0.22, until: 0.28, box: [-6, -48, 44, 4], power: 2.6, breaks: 1, push: 110 }],
    cues: [...cross(0.18, 42, 18), dustAt(0.23, 6, 20)],
  },
  lift: { ...KAEL_HEAVIES.lift, cues: [...cross(0.09, 38, 15), dustAt(0.12)] },
  crescent: {
    ...KAEL_HEAVIES.crescent,
    name: "Rift wheel",
    time: 0.62,
    cancel: 0.36,
    motion: [{ at: 0.1, until: 0.32, vx: 190, settle: true }],
    hits: [
      {
        at: 0.12,
        until: 0.34,
        every: 0.09,
        box: [-46, -36, 46, 4],
        power: 0.95,
        breaks: 0.75,
        push: 110,
        around: true,
      },
    ],
    cues: [
      slashAt(0.1, { radius: 46, from: 215, to: -145, width: 16, squash: 0.4 }),
      slashAt(0.2, { radius: 46, from: 35, to: 395, width: 15, squash: 0.4 }),
      ...ghostAt(0.12, 0.2, 0.28),
    ],
  },
  crescent2: KAEL_HEAVIES.crescent2,
  riftbreaker: {
    ...KAEL_HEAVIES.riftbreaker,
    name: "Crossfall",
    time: 0.66,
    cancel: 0.46,
    hits: [{ at: 0.3, until: 0.35, box: [-14, -52, 52, 6], power: 4, breaks: 3, push: 150, weight: "crush" }],
    cues: [...cross(0.25, 50, 22), ...ghostAt(0.12, 0.2), dustAt(0.3, 9, 24), doAt(BREAKER_AT, breakGround)],
  },
};

export const RIFT_MOVES: Readonly<Record<string, MoveDef>> = {
  ...RIFT_STRINGS,
  ...KAEL_AIR,
  ...CORE,
  riftwalk: {
    ...KAEL_CORE.evade,
    name: "Rift Walk",
    through: true,
    motion: [{ at: 0, until: 0.18, vx: 700 }],
    hits: [{ at: 0, until: 0.18, box: [-14, -36, 14, 0], power: 1.4, breaks: 1, kind: "core", push: 40, around: true }],
  },
  execute: {
    ...KAEL_CORE.execute,
    cues: [
      ...ghostAt(0.02, 0.07, 0.12, 0.17, 0.22, 0.27),
      ...cross(0.22, 58, 27),
      doAt(0.3, finishExecution),
      dustAt(0.3, 10, 14),
    ],
  },
};
