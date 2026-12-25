import { doAt, dustAt, ghostAt, slashAt, tech } from "../../../combat";
import type { MoveDef } from "../../../types/moves";
import { QUICKDRAW_CORE } from "../base/moves";
import { burstWounds } from "../shared/burstWounds";
import { type DrawSpec, drawMoves } from "../shared/drawMoves";
import { executeMove } from "../shared/execute";
import { makeReady } from "../shared/focus";
import { beginStillness, landCuts } from "../shared/stillness";
import { openWound } from "../shared/wounds";
import { petalClick, petalCut, petalScatter } from "./cut";
import { PETAL_BURST, PETAL_CAP } from "./spread";
import { petalStorm } from "./storm";

export const PETAL_DRAW: DrawSpec = {
  glint: { at: 0.5, span: 0.18 },
  slide: 0.3,
  perfect: { reach: 140, power: 4.2, breaks: 2 },
  hasty: { reach: 64, power: 1.6 },
  tired: { reach: 100, power: 2.4, breaks: 1 },
  cut: petalCut,
};

const STILL_MORE = 1;

function sheathe(): void {
  petalClick();
  if (burstWounds(PETAL_BURST) > 0 && tech("sa_sheathe") > 1) {
    makeReady();
  }
}

function bloom(): void {
  const wounds = tech("sa_pb_secret") > 1 ? PETAL_CAP : 2;
  for (const { foe } of landCuts()) {
    openWound(foe, wounds, PETAL_CAP);
  }
  burstWounds(PETAL_BURST);
}

function sheatheMove(time: number, click: number): MoveDef {
  return {
    name: "Sheathe",
    button: "heavy",
    time,
    frames: [
      { at: 0, frame: "sheathe", squash: [0.97, 1.03] },
      { at: click, frame: "click", squash: [1.04, 0.97] },
    ],
    cues: [doAt(click, sheathe)],
  };
}

/** light cuts that gather the crowd, a rising cut that wounds, and a step that wounds all it passes */
export const PETAL_MOVES: Readonly<Record<string, MoveDef>> = {
  ...drawMoves(PETAL_DRAW),
  tap1: {
    name: "Gathering cut",
    button: "light",
    time: 0.3,
    link: 0.15,
    cancel: 0.15,
    frames: [
      { at: 0, frame: "tap1a", squash: [0.95, 1.05] },
      { at: 0.03, frame: "tap1b", squash: [1.12, 0.93] },
    ],
    motion: [{ at: 0.02, until: 0.08, vx: 110, settle: true }],
    hits: [{ at: 0.04, until: 0.08, box: [-2, -36, 40, 0], power: 0.5, pull: 22 }],
    cues: [slashAt(0.03, { radius: 30, from: -20, to: 160, width: 9, squash: 0.6, life: 0.12 })],
  },
  tap2: {
    name: "Gathering turn",
    button: "light",
    time: 0.36,
    link: 0.2,
    cancel: 0.2,
    frames: [
      { at: 0, frame: "tap2a", squash: [0.95, 1.05] },
      { at: 0.05, frame: "tap2b", squash: [1.1, 0.94] },
    ],
    motion: [{ at: 0.03, until: 0.1, vx: 120, settle: true }],
    hits: [{ at: 0.06, until: 0.1, box: [-4, -38, 44, 0], power: 0.6, pull: 18 }],
    cues: [slashAt(0.05, { radius: 32, from: 200, to: 20, width: 9, squash: 0.6, life: 0.12 })],
  },
  rise: {
    name: "Petal rise",
    button: "heavy",
    time: 0.46,
    cancel: 0.3,
    frames: [
      { at: 0, frame: "riseA", squash: [1.08, 0.92] },
      { at: 0.16, frame: "riseB", squash: [0.88, 1.14] },
    ],
    motion: [{ at: 0.12, until: 0.2, vx: 110, settle: true }],
    hits: [{ at: 0.17, until: 0.22, box: [-4, -58, 36, 4], power: 2, breaks: 1, launch: -240 }],
    cues: [slashAt(0.14, { radius: 34, from: -70, to: 120, width: 14 }), doAt(0.17, petalScatter)],
  },
  sheathe: sheatheMove(0.42, 0.3),
  quickSheathe: sheatheMove(0.26, 0.16),
  flow: {
    ...QUICKDRAW_CORE.flow,
    hits: [{ at: 0.02, until: 0.2, box: [-8, -36, 16, 2], power: 0.4, breaks: 0, kind: "core", weight: "light" }],
    cues: [...ghostAt(0, 0.06, 0.12, 0.18), doAt(0, petalScatter)],
  },
  evade: {
    ...QUICKDRAW_CORE.evade,
    name: "Petal slide",
    cues: [dustAt(0, 3), doAt(0.02, petalScatter)],
  },
  storm: {
    name: "Petal Storm",
    button: "skill",
    energy: 40,
    time: 0.46,
    cancel: 0.3,
    always: true,
    frames: [
      { at: 0, frame: "stormA", squash: [0.92, 1.08] },
      { at: 0.16, frame: "stormB", squash: [1.12, 0.92] },
    ],
    cues: [doAt(0.16, petalStorm)],
  },
  stillness: {
    ...QUICKDRAW_CORE.stillness,
    cues: [doAt(0, () => beginStillness(tech("sa_pb_secret") > 0 ? STILL_MORE : 0))],
  },
  stillCut: QUICKDRAW_CORE.stillCut,
  stillEnd: {
    ...QUICKDRAW_CORE.stillEnd,
    cues: [doAt(0.3, petalClick), doAt(0.3, bloom)],
  },
  execute: executeMove(() => petalCut("perfect", 60), petalClick),
};
