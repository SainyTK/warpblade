import { BIG_FOE_HIT } from "../../constants/hitFeel";
import type { Effect } from "../../types/effect";
import type { Enemy } from "../../types/enemy";
import { clamp } from "../../utils/math";
import { enemyBox } from "../enemies/enemy";
import { hero } from "../state";

interface Held {
  live: boolean;
}

const HERO_MID = 16;
const held = new WeakMap<Enemy, Held[]>();

export const isBigFoe = (e: Enemy): boolean => e.rank !== "minion";

export function bigFoeSparkSpot(e: Enemy, dir: number): [number, number] {
  const [left, top, right, bottom] = enemyBox(e);
  const margin = ((bottom - top) * (1 - BIG_FOE_HIT.sparkBand)) / 2;
  return [dir > 0 ? left : right, clamp(hero.y - HERO_MID, top + margin, bottom - margin)];
}

export function holdBigFoeSpark(e: Enemy, spark: Effect): Effect {
  const list = (held.get(e) ?? []).filter((h) => h.live);
  const own: Held = { live: true };
  list.push(own);
  while (list.length > BIG_FOE_HIT.sparksPerFoe) {
    const oldest = list.shift();
    if (oldest) oldest.live = false;
  }
  held.set(e, list);
  return {
    update(dt) {
      own.live = own.live && spark.update(dt);
      return own.live;
    },
    draw: () => spark.draw(),
  };
}
