import { GROUND } from "../../../../constants/stage";
import { glow, place } from "../../../../engine/frame";
import type { Effect } from "../../../../types/effect";
import type { Enemy } from "../../../../types/enemy";
import { clamp } from "../../../../utils/math";
import { FORGE } from "../../colors";
import { MARSHAL_LOOK } from "./constants";

export function createPoolGlow(owner: Enemy, holds: (e: Enemy) => boolean): Effect {
  let t = 0;
  let fade = 0;
  const x = owner.x + owner.face * MARSHAL_LOOK.maulReach;
  return {
    update(dt) {
      t += dt;
      if (owner.hp > 0 && holds(owner)) return true;
      fade += dt;
      return fade < MARSHAL_LOOK.poolFade;
    },
    draw() {},
    drawBack() {
      place();
      const k = clamp(t / 0.15) * (1 - clamp(fade / MARSHAL_LOOK.poolFade));
      const pulse = 0.4 + 0.08 * Math.sin(t * 9);
      glow(x, GROUND - 1, MARSHAL_LOOK.poolRadius, FORGE.molten[3], pulse * k);
    },
  };
}
