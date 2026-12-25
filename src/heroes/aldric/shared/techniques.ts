import { tech } from "../../../combat";
import { hero, progress } from "../../../game/state";
import type { HitSpec, Landed, MoveRun } from "../../../types/moves";

const THIRD_BEHIND = 0.7;
const THIRD_LAUNCH = -280;
const RITES_HEAL = 0.07;

/** what the base techniques every class keeps do to a blow */
export function shapeShared(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (run?.id === "cut3" && tech("al_third") > 0) {
    const [, y0, x1, y1] = spec.box;
    return {
      ...spec,
      box: [-x1 * THIRD_BEHIND, y0, x1, y1],
      around: true,
      launch: tech("al_third") > 1 ? THIRD_LAUNCH : spec.launch,
    };
  }
  if (run?.id === "execute" && spec.weight !== "crush" && tech("al_rites") > 1) {
    return { ...spec, breaks: 2 };
  }
  return spec;
}

export function landedShared(hit: Landed): void {
  if (hit.kind === "execute" && hit.spec.weight === "crush" && tech("al_rites") > 0) {
    hero.hp = Math.min(progress.stats.hp, hero.hp + progress.stats.hp * RITES_HEAL);
  }
}
