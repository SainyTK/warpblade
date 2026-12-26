import { formRamp, strikeAround, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import type { Landed } from "../../../types/moves";
import { vfx } from "../../../vfx";

const ONLOOKERS = { reach: 64, wide: 100, share: 0.6, hard: 0.9, push: 50 } as const;

export function strikeOnlookers(hit: Landed): void {
  const [x, y] = enemyCenter(hit.foe);
  const reach = tech("ce_c_crowd") > 0 ? ONLOOKERS.wide : ONLOOKERS.reach;
  const share = tech("ce_c_crowd") > 1 ? ONLOOKERS.hard : ONLOOKERS.share;
  const met = strikeAround(
    x,
    y,
    reach,
    { power: hit.spec.power * share, push: ONLOOKERS.push, weight: "light" },
    { kind: "light", move: "onlookers", but: new Set([hit.foe]) },
  );
  if (met.length > 0) {
    vfx({ kind: "ring", x, y, ramp: formRamp(), radius: reach * 0.8, life: 0.16, bend: 0.3 });
  }
}
