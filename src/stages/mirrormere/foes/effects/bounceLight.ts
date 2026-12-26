import { disc, ellipseRing, glow, glowLine, hairline, line, place } from "../../../../engine/frame";
import { game } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import type { Beam } from "../../../../types/foeMoves";
import { clamp } from "../../../../utils/math";
import { SILVER } from "../../colors";

export const LAKE_RAY = { lands: 78, up: 6 } as const;

const MIRROR = { ahead: 60, up: 63 } as const;
const HALF = 3;

export function bounceLight(e: Enemy, { warn, live }: Beam): void {
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      return t < warn + live && e.hp > 0 && e.duel.broken <= 0;
    },
    draw() {
      place(e.x, e.y, e.face < 0);
      const k = clamp(t / warn);
      const toY = -LAKE_RAY.up;
      if (t < warn) {
        hairline(MIRROR.ahead, -MIRROR.up, LAKE_RAY.lands, toY, SILVER[4], 0.3 + 0.6 * k);
        ellipseRing(LAKE_RAY.lands, 0, 4 + 8 * k, 1 + 1.4 * k, SILVER[4], k);
      } else {
        const wide = HALF * clamp((warn + live - t) * 9);
        for (let o = -wide; o <= wide; o += 0.5) {
          const c = Math.abs(o) > wide * 0.6 ? SILVER[3] : SILVER[4];
          line(MIRROR.ahead + o, -MIRROR.up, LAKE_RAY.lands + o, toY, c);
        }
        glowLine(MIRROR.ahead, -MIRROR.up, LAKE_RAY.lands, toY, 10, SILVER[2], 0.5);
      }
      disc(MIRROR.ahead, -MIRROR.up, 2 + 3 * k, SILVER[4], 1);
      glow(MIRROR.ahead, -MIRROR.up, 12 + 14 * k, SILVER[3], 0.3 + 0.4 * k);
      place();
    },
  });
}
