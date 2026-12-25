import { doAt, dustAt, finishExecution, slashAt, soundAt } from "../../../combat";
import { sfx } from "../../../services/audio";
import type { MoveDef } from "../../../types/moves";
import { KAEL_AIR, KAEL_CORE, KAEL_HEAVIES } from "../base/moves";
import { lance, novaBreak, novaGather } from "./light";

const HELD = 60;

/** a broad crystal greatblade: slower, wider, and steady through gold blows on every ender */
export const PRISM_MOVES: Readonly<Record<string, MoveDef>> = {
  ...KAEL_AIR,
  cut1: {
    name: "Facet cut",
    button: "light",
    time: 0.48,
    link: 0.28,
    frames: [
      { at: 0, frame: "cut1a", squash: [0.93, 1.07] },
      { at: 0.11, frame: "cut1b", squash: [1.16, 0.9] },
    ],
    motion: [{ at: 0.06, until: 0.18, vx: 110, settle: true }],
    hits: [{ at: 0.13, until: 0.18, box: [-8, -42, 48, 4], power: 1.6, push: 60 }],
    cues: [slashAt(0.1, { radius: 40, from: 125, to: -55, width: 18 })],
  },
  cut2: {
    name: "Facet return",
    button: "light",
    time: 0.48,
    link: 0.28,
    frames: [
      { at: 0, frame: "cut2a", squash: [0.93, 1.07] },
      { at: 0.11, frame: "cut2b", squash: [1.16, 0.9] },
    ],
    motion: [{ at: 0.06, until: 0.18, vx: 110, settle: true }],
    hits: [{ at: 0.13, until: 0.18, box: [-8, -44, 50, 4], power: 1.7, push: 70 }],
    cues: [slashAt(0.1, { radius: 42, from: -60, to: 125, width: 18 })],
  },
  cut3: {
    name: "Prism turn",
    button: "light",
    time: 0.6,
    link: 0.36,
    armor: [0.06, 0.26],
    frames: [
      { at: 0, frame: "cut3a", squash: [0.92, 1.07] },
      { at: 0.16, frame: "cut3b", squash: [1.18, 0.9] },
    ],
    motion: [{ at: 0.1, until: 0.24, vx: 150, settle: true }],
    hits: [{ at: 0.18, until: 0.26, box: [-40, -36, 52, 4], power: 2.1, push: 110, around: true }],
    cues: [slashAt(0.15, { radius: 47, from: 205, to: -40, width: 20, squash: 0.5 }), dustAt(0.18)],
  },
  cleave: {
    ...KAEL_HEAVIES.cleave,
    name: "Prism cleave",
    armor: [0.08, 0.34],
    hits: [{ at: 0.26, until: 0.32, box: [-6, -52, 50, 4], power: 3.4, breaks: 1, push: 130 }],
    cues: [slashAt(0.22, { radius: 46, from: 155, to: -65, width: 24, life: 0.24 }), dustAt(0.27, 7, 24)],
  },
  lift: { ...KAEL_HEAVIES.lift, name: "Rising facet", armor: [0.02, 0.2] },
  crescent: {
    ...KAEL_HEAVIES.crescent,
    name: "Prism wheel",
    armor: [0.02, 0.26],
    hits: [{ at: 0.16, until: 0.25, box: [-52, -34, 52, 4], power: 2.5, breaks: 2, push: 170, around: true }],
    cues: [slashAt(0.12, { radius: 52, from: 215, to: -145, width: 22, squash: 0.38, life: 0.28 })],
  },
  crescent2: KAEL_HEAVIES.crescent2,
  riftbreaker: { ...KAEL_HEAVIES.riftbreaker, name: "Shatterfall", armor: [0, 0.4] },
  evade: {
    ...KAEL_CORE.evade,
    name: "Armoured step",
    time: 0.3,
    safe: [0, 0.15],
    armor: [0.15, 0.3],
    motion: [{ at: 0, until: 0.16, vx: 300 }],
    cues: [dustAt(0, 5), soundAt(0, () => sfx.block())],
  },
  ward: {
    name: "Prism Ward",
    button: "core",
    time: HELD,
    cancel: 0.08,
    link: HELD,
    steer: 1,
    always: true,
    frames: [{ at: 0, frame: "ward", squash: [1.12, 0.92] }],
  },
  refract: {
    name: "Refraction",
    button: "core",
    time: 0.42,
    cancel: 0.12,
    link: 0.12,
    turns: false,
    always: true,
    safe: [0, 0.3],
    frames: [{ at: 0, frame: "refract", squash: [1.2, 0.86] }],
  },
  lance: {
    name: "Prism Lance",
    button: "skill",
    energy: 40,
    time: 0.62,
    cancel: 0.42,
    always: true,
    armor: [0, 0.4],
    frames: [
      { at: 0, frame: "lanceA", squash: [0.9, 1.08] },
      { at: 0.2, frame: "lanceB", squash: [1.22, 0.88] },
    ],
    cues: [doAt(0.2, lance), dustAt(0.2, 6)],
  },
  burst: {
    name: "Prism Nova",
    button: "burst",
    time: 1.5,
    cancel: 1.4,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 1.5],
    frames: [
      { at: 0, frame: "burstA", squash: [0.9, 1.12] },
      { at: 0.95, frame: "breakB", squash: [1.26, 0.8] },
    ],
    cues: [doAt(0.05, novaGather), doAt(0.98, novaBreak)],
  },
  execute: {
    ...KAEL_CORE.execute,
    cues: [
      slashAt(0.24, { radius: 60, from: 170, to: -80, width: 34, life: 0.3 }),
      doAt(0.3, finishExecution),
      dustAt(0.3, 12, 14),
    ],
  },
};
