import { GROUND } from "../../../constants/stage";
import { glow, glowLine, place } from "../../../engine/frame";
import { clampStageX } from "../../../game/adventure";
import { game } from "../../../game/state";
import type { Enemy, EnemyState } from "../../../types/enemy";
import { clamp } from "../../../utils/math";
import { RAMPS } from "../../../vfx";
import { RIFT } from "../colors";
import { drawSword } from "../sword";
import { warpFoe } from "../warp";
import { warpToSword } from "./hurl";
import { bladeOf } from "./state";

const CHEST = 20;
const RAIN = { step: 26, height: 150, seconds: 0.3, stands: 0.5, fade: 0.25, buried: 5 } as const;

export function arriveDuring(e: Enemy, x: number, at: number, from: EnemyState, pose: EnemyState): void {
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      if (e.state !== from || e.hp <= 0 || e.duel.broken > 0) {
        return false;
      }
      if (t < at) {
        return true;
      }
      if (!warpToSword(e)) {
        warpFoe(e, x, GROUND, CHEST, RAMPS.crystal);
      }
      Object.assign(e, { state: pose, st: 0 });
      return false;
    },
    draw() {},
  });
}

interface FallingSword {
  x: number;
  lands: number;
}

export function rainSwords(
  e: Enemy,
  zones: readonly { from: number; to: number }[],
  wind: number,
  ripple: number,
): void {
  const falling = zones.flatMap(({ from, to }): FallingSword[] => {
    const count = Math.max(1, Math.round(Math.abs(to - from) / RAIN.step));
    return Array.from({ length: count }, (_, i) => {
      const u = (i + 0.5) / count;
      return { x: clampStageX(from + (to - from) * u, 4), lands: wind + ripple * u };
    });
  });
  const last = wind + ripple + RAIN.stands + RAIN.fade;
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      return t < last && e.hp > 0;
    },
    draw() {
      place();
      for (const { x, lands } of falling) {
        const since = t - lands;
        if (since < -RAIN.seconds || since > RAIN.stands + RAIN.fade) {
          continue;
        }
        const up = since < 0 ? (-since / RAIN.seconds) * RAIN.height : 0;
        const alpha = clamp((RAIN.stands + RAIN.fade - since) / RAIN.fade);
        const buried = since < 0 ? 0 : RAIN.buried;
        drawSword(bladeOf(e) === "lost" && x % 2 > 1 ? "lost" : "old", {
          x,
          y: GROUND + 2 - up,
          angle: Math.PI / 2,
          buried,
          alpha,
        });
        if (since < 0) {
          glowLine(x, GROUND - up - 60, x, GROUND - up, 5, RIFT[4], 0.4);
        } else {
          glow(x, GROUND - 10, 14, RIFT[3], 0.4 * alpha);
        }
      }
    },
  });
}
