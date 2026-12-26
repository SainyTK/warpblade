import { ascended, formRamp } from "../../../combat";
import { hero } from "../../../game/state";
import { safeHeroDestination } from "../../../game/terrain";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { pressCartwheel } from "../shared/cartwheel";
import { insideStorm, otherStorm } from "./storms";

const CHEST = 18;

export function pressStormWheel(): boolean {
  const from = insideStorm(hero.x);
  const to = ascended("za_stormroad") && from ? otherStorm(from) : null;
  if (!pressCartwheel()) {
    return false;
  }
  if (!to) {
    return true;
  }
  const start = { x: hero.x, y: hero.y };
  const place = safeHeroDestination(to.x, hero.y);
  Object.assign(hero, { x: place.x, y: place.y });
  const ramp = formRamp();
  vfx({ kind: "line", x: start.x, y: start.y - CHEST, toX: hero.x, toY: hero.y - CHEST, width: 6, ramp, life: 0.18 });
  for (const x of [start.x, hero.x]) {
    vfx({ kind: "ring", x, y: hero.y - CHEST, ramp, radius: 30, life: 0.24, bend: 0.5 });
  }
  sfx.warp();
  return true;
}
