import { tech } from "../../../combat";
import type { HitSpec } from "../../../types/moves";
import { rowBreak } from "./arts/clearMind";

const LONG = 190 / 140;

export const perfectReach = (reach: number): number => (tech("sa_reach") > 0 ? reach * LONG : reach);

export const bothWays = (): boolean => tech("sa_reach") > 1;

export function shapePerfect(spec: HitSpec): HitSpec {
  const [x0, y0, x1, y1] = spec.box;
  const far = perfectReach(x1);
  return {
    ...spec,
    breaks: (spec.breaks ?? 0) + rowBreak(),
    box: [bothWays() ? -far : x0, y0, far, y1],
    around: bothWays(),
  };
}
