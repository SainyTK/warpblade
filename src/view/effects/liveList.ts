import type { VfxCue } from "../../types/stageView";
import { thinCrowd } from "./crowd";
import { delayOf, type Live, lifeOf } from "./live";

const MOTION_KINDS: ReadonlySet<VfxCue["kind"]> = new Set(["punch", "impactFrame", "speedLines", "ghost"]);

export interface LiveList {
  readonly all: readonly Live[];
  intake(cues: readonly VfxCue[]): void;
  advance(dt: number, start: (live: Live) => void): void;
  clear(): void;
}

export function liveList(reducedMotion: boolean): LiveList {
  let all: Live[] = [];
  let seq = 0;
  return {
    get all() {
      return all;
    },
    intake(cues) {
      for (const cue of cues) {
        if (reducedMotion && MOTION_KINDS.has(cue.kind)) {
          continue;
        }
        seq++;
        all.push({
          cue,
          age: 0,
          wait: delayOf(cue),
          life: lifeOf(cue),
          seed: (seq * 0.6180339) % 1,
          seq,
          started: false,
          thin: false,
        });
      }
    },
    advance(dt, start) {
      const kept: Live[] = [];
      const begun: Live[] = [];
      for (const live of all) {
        if (live.wait > 0) {
          live.wait -= dt;
          if (live.wait > 0) {
            kept.push(live);
            continue;
          }
          live.age = -live.wait;
          live.wait = 0;
        } else if (live.started) {
          live.age += dt;
        }
        if (!live.started) {
          live.started = true;
          begun.push(live);
        }
        if (live.age < live.life) {
          kept.push(live);
        }
      }
      all = kept;
      thinCrowd(begun);
      for (const live of begun) {
        start(live);
      }
    },
    clear() {
      all = [];
    },
  };
}
