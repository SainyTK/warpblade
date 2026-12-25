import type { VfxCue } from "../../types/stageView";
import { LIFE } from "../constants";

export interface Live<C extends VfxCue = VfxCue> {
  cue: C;
  age: number;
  wait: number;
  life: number;
  seed: number;
  seq: number;
  started: boolean;
  thin: boolean;
}

export type LiveOf<K extends VfxCue["kind"]> = Live<Extract<VfxCue, { kind: K }>>;

export function lifeOf(cue: VfxCue): number {
  switch (cue.kind) {
    case "book":
      return cue.life ?? LIFE.book;
    case "arc":
      return cue.life ?? LIFE.arc;
    case "line":
      return cue.life ?? LIFE.line;
    case "ring":
      return cue.life ?? LIFE.ring;
    case "sparks":
    case "trail":
      return 0;
    default:
      return cue.life;
  }
}

export const delayOf = (cue: VfxCue): number => ("delay" in cue ? (cue.delay ?? 0) : 0);

export const progress = (live: Live): number => (live.life > 0 ? Math.min(1, live.age / live.life) : 1);

export const isKind = <K extends VfxCue["kind"]>(live: Live, kind: K): live is LiveOf<K> => live.cue.kind === kind;
