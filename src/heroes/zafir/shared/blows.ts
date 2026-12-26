import { tech } from "../../../combat";
import type { HitSpec, MoveRun } from "../../../types/moves";
import { momentumPower, momentumShare } from "./momentum";

export const WORLD_TAG = "zafir-world";
export const PLAIN_TAG = "zafir-plain";

const REACH = { least: 0.8, most: 1.3 } as const;
const AGAIN = 0.08;
const UNSCALED: ReadonlySet<string> = new Set(["execute", "fling", "burst"]);

const reach = (): number => REACH.least + (REACH.most - REACH.least) * momentumShare();

function strikesTwice(run: MoveRun): boolean {
  return run.id === "turn" && tech("za_turn") > 0;
}

export function momentumBlow(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run || spec.tag === WORLD_TAG || UNSCALED.has(run.id)) {
    return spec;
  }
  const grow = reach();
  const [x0, y0, x1, y1] = spec.box;
  const grown: HitSpec = {
    ...spec,
    power: spec.power * momentumPower(),
    box: [x0 * grow, y0 * grow, x1 * grow, y1],
  };
  if (!strikesTwice(run)) {
    return grown;
  }
  return { ...grown, until: (spec.until ?? spec.at) + AGAIN, every: AGAIN };
}
