import type { VfxCue } from "../../types/stageView";
import { CROWD } from "../constants";
import type { Live } from "./live";

const DEG = Math.PI / 180;

function strength(cue: VfxCue): number {
  switch (cue.kind) {
    case "book":
      return cue.size * cue.size * (cue.stretch ?? 1) * (cue.alpha ?? 1);
    case "arc":
      return cue.radius * cue.width * Math.abs(cue.to - cue.from) * DEG * 2;
    case "line":
      return Math.hypot(cue.toX - cue.x, cue.toY - cue.y) * cue.width;
    case "ring":
      return cue.radius * 2;
    case "sparks":
      return cue.count * 4;
    default:
      return 0;
  }
}

const spot = (cue: VfxCue): { x: number; y: number } | null => ("x" in cue && "ramp" in cue ? cue : null);

export function thinCrowd(started: readonly Live[]): void {
  const ranked = started
    .filter((live) => spot(live.cue) && strength(live.cue) > 0)
    .sort((a, b) => strength(b.cue) - strength(a.cue));
  const leaders: { x: number; y: number }[] = [];
  for (const live of ranked) {
    const at = spot(live.cue);
    if (!at) {
      continue;
    }
    const near = leaders.some((l) => Math.hypot(l.x - at.x, l.y - at.y) < CROWD.reach);
    live.thin = near;
    if (!near) {
      leaders.push(at);
    }
  }
}
