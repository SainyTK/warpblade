import { glow, place, polygon, sparkle } from "../../../../engine/frame";
import { game, lights } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import { AMBER, SILVER } from "../../colors";

const CONE = { life: 0.3, ahead: 14, up: 24, reach: 54, top: -22, bottom: 23, rays: 6 } as const;

export function dazzle(e: Enemy): void {
  const x = e.x + e.face * CONE.ahead;
  const y = e.y - CONE.up;
  const flip = e.face < 0;
  let t = 0;
  lights.add(x + e.face * 20, y, 70, SILVER[4], 0.9, 0.25);
  game.fx.push({
    update(dt) {
      t += dt;
      return t < CONE.life;
    },
    draw() {
      const k = 1 - t / CONE.life;
      place(x, y, flip);
      for (let i = 0; i < CONE.rays; i++) {
        const from = CONE.top + ((CONE.bottom - CONE.top) * i) / CONE.rays;
        const to = from + ((CONE.bottom - CONE.top) / CONE.rays) * (0.35 + 0.5 * k);
        polygon(
          [
            [0, 0],
            [CONE.reach, from],
            [CONE.reach, to],
          ],
          i % 2 ? SILVER[4] : AMBER[4],
          0.85 * k,
        );
      }
      sparkle(0, 0, 9 * k + 3, SILVER[4], AMBER[3], k);
      glow(CONE.reach / 2, 0, 50, AMBER[4], 0.6 * k);
      place();
    },
  });
}
