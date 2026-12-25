import { pressLag, tech } from "../../../combat";
import type { MoveDef, MoveRun } from "../../../types/moves";

export type Beat = "on" | "off" | "late";

export const BEAT = { early: 0.05, late: 0.08 } as const;

const WIDE_LATE = 0.04;

const glints = new WeakMap<MoveDef, number>();

export function withGlint(def: MoveDef, at: number): MoveDef {
  glints.set(def, at);
  return def;
}

export function beatOf(run: MoveRun | null): Beat {
  const glint = run ? glints.get(run.def) : undefined;
  if (!run || glint === undefined) {
    return "late";
  }
  const off = run.t - glint - pressLag();
  if (off < -BEAT.early) {
    return "off";
  }
  return off <= BEAT.late + (tech("ce_glint") > 0 ? WIDE_LATE : 0) ? "on" : "late";
}

export const beatOpen = (run: MoveRun | null): boolean => beatOf(run) === "on";
