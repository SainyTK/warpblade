import { hero } from "../../../game/state";
import type { HitSpec, Landed, MoveRun } from "../../../types/moves";
import { bladeBlow, bladeLanded } from "./blade";
import { fired } from "./fired";
import { dropShell } from "./partingShell";
import { leaveSmoke, smokeBlow } from "./smoke";

const ROUND_BLOWS: ReadonlySet<string> = new Set(["stab", "cannon", "crossed"]);

const ownHit = (hit: HitSpec, run: MoveRun): boolean => run.def.hits?.includes(hit) ?? false;

export function gunnerShape(hit: HitSpec, run: MoveRun | null): HitSpec {
  if (!run || !ownHit(hit, run)) {
    return smokeBlow(hit);
  }
  const shot = ROUND_BLOWS.has(run.id) && run.n !== 0 ? fired(hit) : hit;
  return smokeBlow(bladeBlow(shot, run));
}

export function gunnerBegan(run: MoveRun): void {
  if (run.def.button === "evade") {
    dropShell();
  }
}

export function gunnerLanded(hit: Landed, lastCut: string): void {
  bladeLanded(hit, hero.run, lastCut);
  leaveSmoke();
}
