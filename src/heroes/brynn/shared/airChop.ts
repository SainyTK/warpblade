import { tech } from "../../../combat";
import type { HitSpec, MoveRun } from "../../../types/moves";

const DRIVEN = { launch: 320, breaks: 1 } as const;
const ONE = ["chop"] as const;
const TWO = ["chop", "chop2"] as const;

export const airChops = (): readonly string[] => (tech("br_chop") > 0 ? TWO : ONE);

export function driveDown(hit: HitSpec, run: MoveRun): HitSpec {
  if (run.id !== "chop2" || tech("br_chop") < 2) {
    return hit;
  }
  return { ...hit, kind: "heavy", breaks: DRIVEN.breaks, launch: DRIVEN.launch, spike: true };
}
