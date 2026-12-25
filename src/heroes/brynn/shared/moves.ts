import { doAt, dustAt, finishExecution, ghostAt, slashAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";

const TACKLE_HIT = { box: [-2, -36, 30, 2], push: 180 } as const;

export const BRYNN_SHARED: Readonly<Record<string, MoveDef>> = {
  evade: {
    name: "Heavy Roll",
    button: "evade",
    time: 0.46,
    cancel: 0.34,
    always: true,
    safe: [0, 0.13],
    frames: [{ at: 0, frame: "evade", squash: [1.16, 0.86] }],
    motion: [{ at: 0, until: 0.34, vx: 250, settle: true }],
    cues: [dustAt(0, 4), dustAt(0.3, 3)],
  },
  tackle: {
    name: "Shoulder Tackle",
    button: "heavy",
    time: 0.52,
    cancel: 0.38,
    armor: [0, 0.34],
    frames: [
      { at: 0, frame: "tackleA", squash: [0.9, 1.08] },
      { at: 0.1, frame: "tackleB", squash: [1.22, 0.86] },
    ],
    motion: [{ at: 0.08, until: 0.28, vx: 330, settle: true }],
    hits: [{ at: 0.1, until: 0.26, ...TACKLE_HIT, power: 1.8, breaks: 2 }],
    cues: [dustAt(0.1, 5), ...ghostAt(0.12, 0.18)],
  },
  ram: {
    name: "Battering Ram",
    button: "heavy",
    time: 0.6,
    cancel: 0.46,
    armor: [0, 0.44],
    frames: [
      { at: 0, frame: "tackleA", squash: [0.9, 1.08] },
      { at: 0.1, frame: "tackleB", squash: [1.24, 0.84] },
    ],
    motion: [{ at: 0.08, until: 0.4, vx: 380, settle: true }],
    hits: [{ at: 0.1, until: 0.38, ...TACKLE_HIT, power: 1.8, breaks: 2 }],
    cues: [dustAt(0.1, 5), ...ghostAt(0.12, 0.2, 0.28)],
  },
  lift: {
    name: "Charging Tackle",
    button: "heavy",
    time: 0.4,
    cancel: 0.4,
    always: true,
    armor: [0, 0.4],
    frames: [
      { at: 0, frame: "tackleA", squash: [0.92, 1.06] },
      { at: 0.07, frame: "tackleB", squash: [1.2, 0.88] },
    ],
    motion: [{ at: 0.06, until: 0.24, vx: 300, settle: true }],
    hits: [{ at: 0.08, until: 0.22, ...TACKLE_HIT, power: 1.5, breaks: 2 }],
    cues: [dustAt(0.08, 5), ...ghostAt(0.1)],
  },
  chop: {
    name: "Air Chop",
    button: "light",
    time: 0.42,
    link: 0.3,
    gravity: 0.4,
    steer: 0.4,
    lands: true,
    frames: [
      { at: 0, frame: "airA", squash: [0.94, 1.06] },
      { at: 0.1, frame: "airB", squash: [1.12, 0.9] },
    ],
    hits: [{ at: 0.12, until: 0.2, box: [-6, -44, 52, 16], power: 1.3, push: 60 }],
    cues: [slashAt(0.09, { radius: 46, from: 110, to: -80, width: 18 })],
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
      { at: 0, until: 0.1, vx: 0, vy: -60 },
      { at: 0.12, until: 1.4, vx: 30, vy: 480 },
    ],
    hits: [{ at: 0.12, until: 1.4, box: [-14, -26, 20, 14], power: 1.8, breaks: 1, spike: true }],
    cues: ghostAt(0.14, 0.2, 0.26),
  },
  execute: {
    name: "Execution",
    button: "heavy",
    kind: "execute",
    time: 0.7,
    cancel: 0.54,
    gravity: 0,
    turns: false,
    always: true,
    frames: [
      { at: 0, frame: "executeA", squash: [0.9, 1.12] },
      { at: 0.26, frame: "executeB", squash: [1.3, 0.78] },
    ],
    motion: [{ at: 0.22, until: 0.32, vx: 140, settle: true }],
    cues: [
      slashAt(0.25, { radius: 64, from: 150, to: -120, width: 32, life: 0.28 }),
      doAt(0.3, finishExecution),
      dustAt(0.3, 10, 18),
    ],
  },
};
