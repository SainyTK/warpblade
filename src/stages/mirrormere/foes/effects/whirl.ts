import { fleck, glow, place, polygon } from "../../../../engine/frame";
import { game } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import { clamp, TAU } from "../../../../utils/math";
import { MIRROR_INK, SILVER } from "../../colors";

export const WHIRL = { seconds: 0.62, reach: 66, flat: 9, up: 20, blades: 9, spin: 15 } as const;

function blade(x: number, y: number, near: boolean): void {
  polygon(
    [
      [x - 5.5, y],
      [x, y - 3.6],
      [x + 5.5, y],
      [x, y + 3.6],
    ],
    MIRROR_INK,
  );
  polygon(
    [
      [x - 4.4, y],
      [x, y - 2.6],
      [x + 4.4, y],
      [x, y + 2.6],
    ],
    SILVER[near ? 3 : 2],
  );
  fleck(x, y - 1, SILVER[4]);
}

export function whirlBlades(e: Enemy): void {
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      return t < WHIRL.seconds && e.state === "swipe";
    },
    draw() {
      const k = clamp(t * 7) * clamp((WHIRL.seconds - t) * 8);
      place(e.x, e.y - WHIRL.up);
      for (let i = 0; i < WHIRL.blades; i++) {
        const a = t * WHIRL.spin + (i / WHIRL.blades) * TAU;
        const far = (0.62 + 0.38 * ((i % 3) / 2)) * WHIRL.reach * k;
        blade(Math.cos(a) * far, Math.sin(a) * WHIRL.flat + ((i % 3) - 1) * 9, Math.sin(a) > 0);
      }
      glow(0, 0, WHIRL.reach, SILVER[2], 0.4 * k);
      place();
    },
  });
}
