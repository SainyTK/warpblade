import { doAt, dustAt, finishExecution, ghostAt, slashAt, soundAt } from "../../../combat";
import { sfx } from "../../../services/audio";
import type { MoveDef } from "../../../types/moves";
import { RAMPS } from "../../../vfx";
import { placeShadow } from "../shared/shadow";
import { totalEclipseCues } from "../shared/totalEclipse";
import { swapShadow } from "../shared/trade";
import { throwWheel } from "./wheel";

export const SHADOW_MOVES: Readonly<Record<string, MoveDef>> = {
  shadow: {
    name: "Shadow",
    button: "core",
    time: 0.26,
    cancel: 0.14,
    always: true,
    frames: [{ at: 0, frame: "shadow", squash: [0.94, 1.06] }],
    cues: [doAt(0.04, placeShadow)],
  },
  swap: {
    name: "Trade",
    button: "core",
    time: 0.36,
    cancel: 0.18,
    link: 0.14,
    gravity: 0.2,
    turns: false,
    always: true,
    safe: [0, 0.22],
    frames: [
      { at: 0, frame: "swap", squash: [1.3, 0.76] },
      { at: 0.06, frame: "arrive", squash: [1.14, 0.9] },
    ],
    cues: [doAt(0.03, swapShadow), slashAt(0.06, { radius: 36, from: 150, to: -60, width: 15, ramp: RAMPS.dusk })],
  },
};

export const BASE_TOOLS: Readonly<Record<string, MoveDef>> = {
  evade: {
    name: "Flip",
    button: "evade",
    time: 0.4,
    cancel: 0.32,
    gravity: 0.9,
    always: true,
    safe: [0, 0.3],
    frames: [
      { at: 0, frame: "flip", squash: [0.9, 1.1] },
      { at: 0.08, frame: "flip", angle: -90 },
      { at: 0.16, frame: "flip", angle: -180 },
      { at: 0.24, frame: "flip", angle: -270 },
      { at: 0.32, frame: "land", squash: [1.12, 0.9] },
    ],
    motion: [
      { at: 0, until: 0.06, vy: -290 },
      { at: 0, until: 0.34, vx: 250 },
    ],
    cues: [...ghostAt(0.06, 0.14, 0.22), soundAt(0, () => sfx.evade())],
  },
  wheel: {
    name: "Eclipse Wheel",
    button: "skill",
    energy: 40,
    time: 0.4,
    cancel: 0.24,
    gravity: 0.3,
    always: true,
    frames: [
      { at: 0, frame: "finA", squash: [0.94, 1.06] },
      { at: 0.06, frame: "wheelA", squash: [1.12, 0.92] },
      { at: 0.12, frame: "wheelB" },
    ],
    cues: [doAt(0.1, throwWheel)],
  },
  burst: {
    name: "Total Eclipse",
    button: "burst",
    time: 1.5,
    cancel: 1.4,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 1.5],
    frames: [
      { at: 0, frame: "burstA", squash: [0.9, 1.12] },
      { at: 0.44, frame: "burstB" },
      { at: 1.02, frame: "finSlam", squash: [1.24, 0.82] },
    ],
    cues: totalEclipseCues(),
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
      { at: 0, until: 0.12, vy: -240, settle: true },
      { at: 0.18, until: 0.28, vx: 150, vy: 400 },
    ],
    cues: [
      ...ghostAt(0.02, 0.08, 0.14),
      slashAt(0.22, { radius: 54, from: 170, to: -80, width: 26, life: 0.26, ramp: RAMPS.dusk }),
      slashAt(0.25, { radius: 46, from: -80, to: 170, width: 14, life: 0.22, ramp: RAMPS.dawn }),
      doAt(0.28, finishExecution),
      dustAt(0.28, 10, 14),
    ],
  },
};
