import { doAt, formRamp, ghostAt } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveCue, MoveDef } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { bothWays, perfectReach } from "./reach";
import type { Glint, Grade } from "./timing";

export type DrawGrade = Exclude<Grade, "tap">;

const HELD = 60;

/** what a class's draws reach and deal, and the picture of its cut */
export interface DrawSpec {
  glint: Glint;
  /** the share of the walk the stance keeps */
  slide: number;
  perfect: { reach: number; power: number; breaks: number };
  hasty: { reach: number; power: number };
  tired: { reach: number; power: number; breaks: number };
  cut(grade: DrawGrade, reach: number): void;
}

const CHEST = 18;

/** the cut as the player sees it: Long Moon lengthens a Perfect Draw and at its second rank adds the line behind */
function showCut(spec: DrawSpec, grade: DrawGrade, reach: number): void {
  if (grade !== "perfect") {
    spec.cut(grade, reach);
    return;
  }
  const far = perfectReach(reach);
  spec.cut(grade, far);
  if (bothWays()) {
    const y = hero.y - CHEST;
    vfx({ kind: "line", x: hero.x, y, toX: hero.x - hero.face * far, toY: y, width: 4, ramp: formRamp(), life: 0.2 });
  }
}

const cutAt = (spec: DrawSpec, grade: DrawGrade, reach: number): MoveCue => doAt(0, () => showCut(spec, grade, reach));

function stance(spec: DrawSpec, air: boolean): MoveDef {
  const pose = air ? "airStance" : "stance";
  return {
    name: "Draw stance",
    button: "light",
    time: HELD,
    cancel: 0,
    link: HELD,
    steer: spec.slide,
    always: true,
    frames: [
      { at: 0, frame: pose, squash: [0.93, 1.07] },
      { at: spec.glint.at, frame: air ? "airStance" : "glint", squash: [1.05, 0.96] },
    ],
  };
}

function perfect(spec: DrawSpec, air: boolean): MoveDef {
  const { reach, power, breaks } = spec.perfect;
  return {
    name: "Perfect Draw",
    button: "light",
    kind: "heavy",
    time: 0.44,
    link: 0.3,
    cancel: 0.26,
    gravity: air ? 0 : 1,
    through: true,
    frames: [
      { at: 0, frame: air ? "airDraw" : "draw", squash: [1.24, 0.86] },
      { at: 0.24, frame: air ? "airDraw" : "recover" },
    ],
    motion: [{ at: 0, until: 0.08, vx: 520, settle: true }],
    hits: [{ at: 0.01, until: 0.05, box: [-8, -38, reach, 2], power, breaks, push: 40, weight: "heavy" }],
    cues: [cutAt(spec, "perfect", reach), ...ghostAt(0, 0.04)],
  };
}

function hasty(spec: DrawSpec, air: boolean): MoveDef {
  const { reach, power } = spec.hasty;
  return {
    name: "Hasty draw",
    button: "light",
    time: 0.34,
    link: 0.22,
    cancel: 0.2,
    gravity: air ? 0.3 : 1,
    frames: [{ at: 0, frame: air ? "airDraw" : "hasty", squash: [1.1, 0.94] }],
    motion: [{ at: 0, until: 0.06, vx: 200, settle: true }],
    hits: [{ at: 0.02, until: 0.05, box: [-4, -38, reach, 0], power, push: 50 }],
    cues: [cutAt(spec, "hasty", reach)],
  };
}

function tired(spec: DrawSpec, air: boolean): MoveDef {
  const { reach, power, breaks } = spec.tired;
  return {
    name: "Tired draw",
    button: "light",
    kind: "heavy",
    time: 0.54,
    link: 0.36,
    cancel: 0.34,
    gravity: air ? 0.3 : 1,
    frames: [
      { at: 0, frame: air ? "airDraw" : "tired", squash: [1.14, 0.9] },
      { at: 0.3, frame: air ? "airDraw" : "recover" },
    ],
    motion: [{ at: 0, until: 0.1, vx: 300, settle: true }],
    hits: [{ at: 0.04, until: 0.08, box: [-6, -32, reach, 2], power, breaks, push: 60 }],
    cues: [cutAt(spec, "tired", reach)],
  };
}

/** the stance and the three draws out of it, on the floor and in the air */
export function drawMoves(spec: DrawSpec): Readonly<Record<string, MoveDef>> {
  return {
    stance: stance(spec, false),
    airStance: stance(spec, true),
    draw: perfect(spec, false),
    airDraw: perfect(spec, true),
    hastyDraw: hasty(spec, false),
    airHasty: hasty(spec, true),
    tiredDraw: tired(spec, false),
    airTired: tired(spec, true),
  };
}

/** the move a grade of draw plays from where the hero stands */
export function drawId(grade: DrawGrade, ground: boolean): string {
  if (grade === "perfect") {
    return ground ? "draw" : "airDraw";
  }
  if (grade === "hasty") {
    return ground ? "hastyDraw" : "airHasty";
  }
  return ground ? "tiredDraw" : "airTired";
}

export const PERFECT_DRAWS: ReadonlySet<string> = new Set(["draw", "airDraw"]);
