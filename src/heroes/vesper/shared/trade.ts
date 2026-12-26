import { own, strikeFoe, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { safeHeroDestination } from "../../../game/terrain";
import { sfx } from "../../../services/audio";
import type { Landed } from "../../../types/moves";
import { RAMPS, vfx } from "../../../vfx";
import { foesOnLine } from "./line";
import { FADE_SECONDS, type ShadowState } from "./shadow";

const SWAP_COST = 2;
const LINE = { power: 1.8, breaks: 1, push: 70, half: 13 } as const;
const CHEST = 17;
const SHELTER = 0.3;

export function swapShadow(): Landed[] {
  const shadow = own<ShadowState>().shadow;
  if (!shadow) {
    return [];
  }
  const from = { x: hero.x, y: hero.y };
  const to = safeHeroDestination(shadow.x, shadow.y);
  const between = foesOnLine(from.x, from.y - CHEST, to.x, to.y - CHEST, LINE.half);
  Object.assign(hero, { x: to.x, y: to.y, vx: 0, vy: 0, ground: false });
  hero.inv = Math.max(hero.inv, SHELTER);
  const cost = tech("ve_shadow") > 1 ? 0 : SWAP_COST;
  Object.assign(shadow, { x: from.x, y: from.y, life: Math.max(FADE_SECONDS, shadow.life - cost) });
  vfx({
    kind: "line",
    x: from.x,
    y: from.y - CHEST,
    toX: to.x,
    toY: to.y - CHEST,
    width: 10,
    ramp: RAMPS.dusk,
    life: 0.24,
  });
  vfx({
    kind: "line",
    x: from.x,
    y: from.y - CHEST,
    toX: to.x,
    toY: to.y - CHEST,
    width: 4,
    ramp: RAMPS.dawn,
    life: 0.18,
  });
  sfx.warp();
  return between.flatMap((foe) => {
    const hit = strikeFoe(
      foe,
      { power: LINE.power, breaks: LINE.breaks, push: LINE.push },
      {
        kind: "core",
        move: "swap",
        fromX: from.x,
      },
    );
    return hit ? [hit] : [];
  });
}
