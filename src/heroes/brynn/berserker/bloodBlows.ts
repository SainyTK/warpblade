import { own, tech } from "../../../combat";
import type { HitSpec, MoveRun } from "../../../types/moves";
import { driveDown } from "../shared/airChop";
import { isTrue } from "../shared/chargeRelease";
import { hornToss } from "../shared/horns";
import { swingReach } from "../shared/swingReach";
import { trueFlash, trueShape } from "../shared/trueBlow";
import { healShare, roaring } from "./blood";
import { CHARGE_BLOWS, LOW, low, type PlanState, SWINGS } from "./plan";

const ROAR_POWER = 1.3;
const AGAIN = 0.08;
const RIP_BEHIND = 46;
const TAPS: readonly string[] = SWINGS;

const twice = (hit: HitSpec): HitSpec => ({ ...hit, until: hit.at + AGAIN * 1.5, every: AGAIN });

function cornered(hit: HitSpec, run: MoveRun): HitSpec {
  const rank = tech("br_bb_corner");
  if (rank === 0 || !low(LOW.half)) {
    return hit;
  }
  if (run.id === "maul") {
    return twice(hit);
  }
  if (run.id === "rip" && rank > 1) {
    const [, y0, x1, y1] = hit.box;
    return { ...twice(hit), box: [-RIP_BEHIND, y0, x1, y1], around: true };
  }
  return hit;
}

function shapeRun(hit: HitSpec, run: MoveRun): HitSpec {
  if (TAPS.includes(run.id)) {
    return swingReach(hit);
  }
  if (!CHARGE_BLOWS.has(run.id)) {
    return hornToss(driveDown(hit, run), run);
  }
  const shaped = cornered(hit, run);
  return isTrue(run.n) && run.id !== "cyclone" ? trueShape(shaped) : shaped;
}

export function shapeBlood(hit: HitSpec, run: MoveRun | null): HitSpec {
  const shaped = run ? shapeRun(hit, run) : hit;
  return roaring() ? { ...shaped, power: shaped.power * ROAR_POWER } : shaped;
}

export function beginBlood(run: MoveRun): void {
  if (run.id === "cyclone" || !CHARGE_BLOWS.has(run.id)) {
    return;
  }
  const state = own<PlanState>();
  const { spent } = state;
  state.spent = 0;
  if (!isTrue(run.n)) {
    return;
  }
  trueFlash();
  if (tech("br_bb_pulse") > 1) {
    healShare(spent);
  }
}
