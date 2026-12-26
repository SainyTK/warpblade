import { GROUND } from "../../../../constants/stage";
import { ellipseRing, fleck, place } from "../../../../engine/frame";
import { game } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import { SILVER } from "../../colors";

export function dropLine(e: Enemy): void {
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      return e.hp > 0 && e.state === "wind" && e.stagger <= 0;
    },
    draw() {},
    drawBack() {
      place();
      for (let y = e.y + 12 + ((t * 90) % 6); y < GROUND; y += 6) {
        fleck(e.x, y, SILVER[4], 0.7);
        fleck(e.x, y + 0.5, SILVER[3], 0.7);
      }
      ellipseRing(e.x, GROUND, 9 - 3 * Math.min(1, t * 2), 1.8, SILVER[4], 0.9);
    },
  });
}
