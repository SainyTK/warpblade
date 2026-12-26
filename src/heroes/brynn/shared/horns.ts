import { tech } from "../../../combat";
import type { HitSpec, MoveRun } from "../../../types/moves";

const TOSS = -290;

export const hornToss = (hit: HitSpec, run: MoveRun): HitSpec =>
  run.id === "lift" && tech("br_horns") > 0 ? { ...hit, launch: TOSS } : hit;
