import { dustAt, evade, ghostAt, heldAhead } from "../../../combat";
import type { HitSpec, MoveDef } from "../../../types/moves";

const PASS_TIME = 0.3;

export function stepMoves(passHits: readonly HitSpec[] = []): Record<string, MoveDef> {
  return {
    step: {
      name: "Step Back",
      button: "evade",
      time: 0.3,
      cancel: 0.2,
      turns: false,
      always: true,
      gravity: 0.3,
      safe: [0, 0.18],
      frames: [{ at: 0, frame: "stepBack", squash: [1.12, 0.9] }],
      motion: [{ at: 0, until: 0.17, vx: -300, settle: true }],
      cues: [dustAt(0, 3)],
    },
    pass: {
      name: "Pass",
      button: "evade",
      time: PASS_TIME,
      cancel: 0.2,
      always: true,
      through: true,
      gravity: 0,
      safe: [0, 0.22],
      frames: [{ at: 0, frame: "pass", squash: [1.25, 0.85] }],
      motion: [{ at: 0, until: 0.18, vx: 400 }],
      hits: passHits,
      cues: [...ghostAt(0, 0.06, 0.12), dustAt(0, 3)],
    },
  };
}

export const pressStep = (): boolean => evade(heldAhead() > 0 ? "pass" : "step");
