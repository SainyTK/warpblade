import { ellipseRing, fleck, glow, hairline, place } from "../../../../engine/frame";
import { enemyBox } from "../../../../game/enemies/enemy";
import { game } from "../../../../game/state";
import type { Effect } from "../../../../types/effect";
import type { Enemy } from "../../../../types/enemy";
import { WHITE } from "../../../../utils/color";
import { grain } from "../../../../utils/grain";
import { SPARK } from "../../inks";
import { shielded } from "./store";

const COIL_TOP = 32;
const KINKS = 9;
const FLICKER = 16;
const ROOM = 4;

function bolt(x0: number, y0: number, x1: number, y1: number, beat: number): void {
  let px = x0;
  let py = y0;
  for (let i = 1; i <= KINKS; i++) {
    const u = i / KINKS;
    const loose = Math.sin(u * Math.PI) * 9;
    const nx = x0 + (x1 - x0) * u;
    const ny = y0 + (y1 - y0) * u + (grain(i, beat) - 0.5) * loose;
    hairline(px, py, nx, ny, SPARK[i % 2 ? 3 : 2], 0.9);
    px = nx;
    py = ny;
  }
}

export function createShieldArc(dynamo: Enemy, target: Enemy): Effect {
  return {
    update: () => shielded(target) && game.enemies.includes(target),
    draw() {
      const [x0, y0, x1, y1] = enemyBox(target);
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const rx = (x1 - x0) / 2 + ROOM;
      const ry = (y1 - y0) / 2 + ROOM;
      const beat = Math.floor(game.t * FLICKER);
      place();
      ellipseRing(cx, cy, rx, ry, SPARK[2], 0.55);
      for (let i = 0; i < 5; i++) {
        const a = grain(i, beat) * Math.PI * 2;
        fleck(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, i % 2 ? WHITE : SPARK[3]);
      }
      glow(cx, cy, Math.max(rx, ry) + 6, SPARK[2], 0.22);
      bolt(dynamo.x, dynamo.y - COIL_TOP, cx, cy, beat);
    },
  };
}
