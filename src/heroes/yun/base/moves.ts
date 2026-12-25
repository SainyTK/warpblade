import { doAt, dustAt, ghostAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { plantAtFeet, sendOne } from "../shared/command";
import { tenThousandCues } from "../shared/tenThousand";

const SEND_AT = 0.04;

export const SAGE_MOVES: Readonly<Record<string, MoveDef>> = {
  send: {
    name: "Send",
    button: "light",
    time: 0.3,
    link: 0.15,
    cancel: 0.15,
    always: true,
    frames: [
      { at: 0, frame: "sendA", squash: [0.95, 1.05] },
      { at: SEND_AT, frame: "sendB", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0.02, until: 0.08, vx: 70, settle: true }],
    cues: [doAt(SEND_AT, () => sendOne())],
  },
  sendAir: {
    name: "Send",
    button: "light",
    time: 0.28,
    link: 0.14,
    cancel: 0.14,
    gravity: 0.25,
    steer: 0.5,
    always: true,
    frames: [
      { at: 0, frame: "sendA", squash: [0.95, 1.05] },
      { at: SEND_AT, frame: "sendAir", squash: [1.12, 0.93] },
    ],
    cues: [doAt(SEND_AT, () => sendOne())],
  },
  plant: {
    name: "Plant",
    button: "light",
    time: 0.28,
    link: 0.16,
    cancel: 0.16,
    always: true,
    frames: [{ at: 0, frame: "plant", squash: [1.12, 0.9] }],
    cues: [doAt(0.06, () => plantAtFeet()), dustAt(0.06, 3, 8)],
  },
  evade: {
    name: "Air step",
    button: "evade",
    time: 0.26,
    cancel: 0.18,
    gravity: 0,
    always: true,
    through: true,
    safe: [0, 0.2],
    frames: [{ at: 0, frame: "airStep", squash: [1.16, 0.88], ghost: true }],
    motion: [{ at: 0, until: 0.17, vx: 320, vy: -30 }],
    cues: [...ghostAt(0, 0.06, 0.12), dustAt(0, 3)],
  },
  rain: {
    name: "Sword Rain",
    button: "skill",
    energy: 40,
    time: 0.42,
    cancel: 0.26,
    gravity: 0.2,
    always: true,
    frames: [{ at: 0, frame: "rainCall", squash: [0.9, 1.1] }],
  },
  burst: {
    name: "Ten Thousand Swords",
    button: "burst",
    time: 1.6,
    cancel: 1.5,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 1.6],
    frames: [
      { at: 0, frame: "burstA", squash: [0.9, 1.12] },
      { at: 0.28, frame: "burstB", squash: [1.16, 0.9] },
    ],
    cues: tenThousandCues(),
  },
};
