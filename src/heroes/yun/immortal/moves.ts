import { doAt, dustAt, ghostAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { plantAtFeet } from "../shared/command";
import { SWORD_HAND_MOVES } from "../shared/sageMoves";
import { immortalHeld } from "./cap";
import { heavenGateCues } from "./heavenGate";
import { sendTwins } from "./twinSend";

const SEND_AT = 0.05;

export const IMMORTAL_MOVES: Readonly<Record<string, MoveDef>> = {
  twin: {
    name: "Twin swords",
    button: "light",
    time: 0.34,
    link: 0.18,
    cancel: 0.18,
    always: true,
    frames: [
      { at: 0, frame: "twinA", squash: [0.94, 1.06] },
      { at: SEND_AT, frame: "twinB", squash: [1.15, 0.9] },
    ],
    motion: [{ at: 0.02, until: 0.08, vx: 60, settle: true }],
    cues: [doAt(SEND_AT, () => sendTwins(immortalHeld()))],
  },
  twinAir: {
    name: "Twin swords",
    button: "light",
    time: 0.32,
    link: 0.17,
    cancel: 0.17,
    gravity: 0.1,
    steer: 0.6,
    always: true,
    frames: [
      { at: 0, frame: "twinA", squash: [0.94, 1.06] },
      { at: SEND_AT, frame: "twinAir", squash: [1.12, 0.92] },
    ],
    cues: [doAt(SEND_AT, () => sendTwins(immortalHeld()))],
  },
  twinRide: {
    name: "Twin swords",
    button: "light",
    time: 0.3,
    link: 0.16,
    cancel: 0.16,
    gravity: 0,
    steer: 0.6,
    always: true,
    frames: [{ at: 0, frame: "rideSend", squash: [1.1, 0.93] }],
    cues: [doAt(SEND_AT, () => sendTwins(immortalHeld()))],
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
  lotus: SWORD_HAND_MOVES.leap,
  guard: SWORD_HAND_MOVES.guard,
  guardRide: { ...SWORD_HAND_MOVES.guard, gravity: 0, frames: [{ at: 0, frame: "rideGuard", squash: [1.06, 0.95] }] },
  recallAir: {
    ...SWORD_HAND_MOVES.recallAir,
    frames: [{ at: 0, frame: "airRecall", squash: [1.1, 0.93] }],
  },
  recallRide: {
    ...SWORD_HAND_MOVES.recallAir,
    gravity: 0,
    frames: [{ at: 0, frame: "rideRecall", squash: [1.1, 0.93] }],
  },
  airSweep: {
    ...SWORD_HAND_MOVES.airSweep,
    frames: [
      { at: 0, frame: "airSweepA", squash: [0.92, 1.07] },
      { at: 0.17, frame: "airSweepB", squash: [1.2, 0.88] },
    ],
  },
  evade: {
    name: "Wind step",
    button: "evade",
    time: 0.28,
    cancel: 0.2,
    gravity: 0,
    always: true,
    through: true,
    safe: [0, 0.22],
    frames: [{ at: 0, frame: "windStep", squash: [1.18, 0.86], ghost: true }],
    motion: [{ at: 0, until: 0.19, vx: 360, vy: -60 }],
    cues: [...ghostAt(0, 0.05, 0.1, 0.15), dustAt(0, 3)],
  },
  heavenRain: {
    name: "Heaven's Rain",
    button: "skill",
    energy: 40,
    time: 0.4,
    cancel: 0.24,
    gravity: 0.1,
    always: true,
    frames: [{ at: 0, frame: "heavenCall", squash: [0.9, 1.1] }],
  },
  burst: {
    name: "Ten Thousand Swords",
    button: "burst",
    time: 1.7,
    cancel: 1.6,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 1.7],
    frames: [
      { at: 0, frame: "burstA", squash: [0.9, 1.12] },
      { at: 0.28, frame: "burstB", squash: [1.16, 0.9] },
    ],
    cues: heavenGateCues(),
  },
};
