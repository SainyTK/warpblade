import { doAt, slashAt, soundAt } from "../../../combat";
import { sfx } from "../../../services/audio";
import type { MoveDef } from "../../../types/moves";
import { RAMPS } from "../../../vfx";
import { BASE_TOOLS } from "../base/toolMoves";
import { totalEclipseCues } from "../shared/totalEclipse";
import { corona } from "./corona";
import { enterEclipse } from "./halo";

const JOIN_AT = 1.3;

const CORONA: MoveDef = {
  name: "Corona",
  button: "skill",
  energy: 40,
  time: 0.5,
  cancel: 0.32,
  gravity: 0.3,
  always: true,
  frames: [
    { at: 0, frame: "coronaA", squash: [1.08, 0.92] },
    { at: 0.14, frame: "coronaB", squash: [0.9, 1.12] },
  ],
  cues: [doAt(0.15, corona)],
};

export const ECLIPSE_TOOLS: Readonly<Record<string, MoveDef>> = {
  evade: {
    name: "Eclipse Step",
    button: "evade",
    time: 0.36,
    cancel: 0.28,
    always: true,
    frames: [
      { at: 0, frame: "spinA", squash: [1.08, 0.94] },
      { at: 0.14, frame: "spinB", squash: [1.14, 0.9] },
    ],
    motion: [{ at: 0, until: 0.2, vx: 210, settle: true }],
    hits: [{ at: 0.08, until: 0.2, box: [-30, -38, 30, 2], power: 0.8, push: 70, around: true }],
    cues: [
      soundAt(0, () => sfx.evade()),
      slashAt(0.06, { radius: 32, from: 0, to: 355, width: 9, squash: 0.4, ramp: RAMPS.dusk }),
      slashAt(0.1, { radius: 28, from: 180, to: 535, width: 6, squash: 0.4, ramp: RAMPS.dawn }),
    ],
  },
  corona: CORONA,
  crown: { ...CORONA, energy: 0 },
  burst: {
    ...BASE_TOOLS.burst,
    time: 1.6,
    frames: [...BASE_TOOLS.burst.frames, { at: 1.22, frame: "flourish", squash: [0.9, 1.1] }],
    cues: [...totalEclipseCues(), doAt(JOIN_AT, enterEclipse)],
  },
  execute: BASE_TOOLS.execute,
};
