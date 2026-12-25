import { tech } from "../../../combat";
import type { HitSpec } from "../../../types/moves";

const LONG = 1.33;
const BEHIND = 0.7;

/** Long Arm on a tap swing: farther, and behind her too */
export function swingReach(spec: HitSpec): HitSpec {
  const rank = tech("br_swing");
  if (rank === 0) {
    return spec;
  }
  const [x0, y0, x1, y1] = spec.box;
  const far = x1 * LONG;
  return rank > 1 ? { ...spec, box: [-far * BEHIND, y0, far, y1], around: true } : { ...spec, box: [x0, y0, far, y1] };
}
