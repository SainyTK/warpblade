import {
  book,
  bookAt,
  boxFrom,
  cutRun,
  doAt,
  dustAt,
  ghostAt,
  own,
  soundAt,
  start,
  strike,
  tech,
} from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { FrameSpec, HitSpec, MoveCue, MoveDef, MoveRun } from "../../../types/moves";
import { coupHolds, lungeBreaks, RETREAT_STABS, retreatStabs } from "./common";
import { spendTempo, type TempoState, tempoOf } from "./tempo";

const TAG = "lunge";
const DASH = { from: 0.13, to: 0.29 } as const;
const BLOW_AT = 0.16;
const STAB = { first: 0.32, every: 0.045, power: 0.5, push: 12 } as const;
const STAB_BOX = [0, -34, 42, -6] as const;
const AFTER = 0.1;
const POWER = { least: 1.2, perTempo: 0.3 } as const;
const DASH_SPEED = 480;
const LONG = 1.5;
const KEPT = 1;

export interface LungeLook {
  name: string;
  reach: number;
  most: number;
}

export function stab(k: number): void {
  strike(
    boxFrom(hero.x, hero.y, hero.face, STAB_BOX),
    { power: STAB.power, breaks: 0, push: STAB.push, weight: "light" },
    { kind: "heavy", move: TAG },
  );
  book({ book: "thrust", ahead: 26, up: 12 + ((k * 7) % 16), angle: ((k * 11) % 20) - 10, size: 34, life: 0.08 });
  sfx.swing(1.15 + k * 0.05);
}

function settle(): void {
  cutRun();
  hero.state = hero.ground ? "idle" : "air";
}

const stabTime = (k: number): number => STAB.first + k * STAB.every;

function stabCue(k: number): MoveCue {
  return doAt(stabTime(k), (run: MoveRun) => {
    if (k < run.n) {
      stab(k);
    } else if (k === run.n) {
      settle();
    }
  });
}

function stabFrames(most: number): FrameSpec[] {
  return Array.from({ length: most }, (_, k) => ({
    at: stabTime(k) - 0.02,
    frame: k % 2 === 0 ? "stabA" : "stabB",
    squash: [1.08, 0.95] as const,
  }));
}

export function lungeMove(look: LungeLook): MoveDef {
  const most = look.most + RETREAT_STABS;
  return {
    name: look.name,
    button: "heavy",
    time: stabTime(most) + AFTER,
    cancel: STAB.first,
    frames: [
      { at: 0, frame: "lungeA", squash: [0.9, 1.08] },
      { at: DASH.from + 0.02, frame: "lungeB", squash: [1.28, 0.84] },
      ...stabFrames(most),
    ],
    motion: [{ at: DASH.from, until: DASH.to, vx: DASH_SPEED * look.reach }],
    hits: [{ at: BLOW_AT, until: DASH.to, box: [-6, -30, 30, -8], power: POWER.least, breaks: 1, push: 50, tag: TAG }],
    cues: [
      soundAt(DASH.from, () => sfx.lunge()),
      dustAt(DASH.from, 5),
      bookAt(BLOW_AT - 0.01, { book: "thrust", ahead: 30, up: 18, size: 70, stretch: 1.8, life: 0.14 }),
      ...ghostAt(0.17, 0.21, 0.25),
      ...Array.from({ length: most + 1 }, (_, k) => stabCue(k)),
    ],
  };
}

export function lungeShape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (spec.tag !== TAG || !run) {
    return spec;
  }
  return { ...spec, power: POWER.least + POWER.perTempo * run.n, breaks: 1 + run.n / 2 + lungeBreaks(run) };
}

export function lungeMoves(look: LungeLook): Record<string, MoveDef> {
  return {
    lunge: lungeMove(look),
    lungeLong: lungeMove({ ...look, reach: look.reach * LONG }),
  };
}

export const lungeId = (): string => (tech("ce_lunge") > 0 ? "lungeLong" : "lunge");

export function pressLunge(id = lungeId()): boolean {
  const spent = tempoOf();
  if (!start(id, { n: spent + retreatStabs() })) {
    return false;
  }
  if (coupHolds()) {
    return true;
  }
  spendTempo();
  if (tech("ce_lunge") > 1 && spent > 0) {
    own<TempoState>().tempo = KEPT;
  }
  return true;
}
