import { formRamp, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { FoeBlow } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { openWound } from "../shared/wounds";
import { FULL_WOUNDS, petalCap } from "./cap";

const LAST_INSTANT = 0.1;
const NEAR = 130;
const OTHERS = 2;
const CHEST = 18;

export function lastPetal(blow: FoeBlow): void {
  if (tech("sa_pb_last") === 0 || !hero.run || hero.run.t > LAST_INSTANT) {
    return;
  }
  const ramp = formRamp();
  vfx({ kind: "book", book: "petals", x: hero.x, y: hero.y - CHEST, ramp, size: 60, life: 0.4 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: 46, life: 0.3, bend: 0.6 });
  sfx.chime(11);
  if (blow.foe) {
    openWound(blow.foe, FULL_WOUNDS, petalCap());
  }
  if (tech("sa_pb_last") < 2) {
    return;
  }
  for (const foe of game.enemies) {
    if (foe !== blow.foe && Math.abs(foe.x - hero.x) < NEAR) {
      openWound(foe, OTHERS, petalCap());
    }
  }
}
