import { GROUND } from "../../../../constants/stage";
import { disc, ellipseRing, glow, hairline, place, polygon } from "../../../../engine/frame";
import { floorBlast } from "../../../../game/enemies/moveset";
import { game } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import type { FloorBlast } from "../../../../types/foeMoves";
import { clamp } from "../../../../utils/math";
import { MIRROR_INK, ROSE } from "../../colors";

const BLOOM: FloorBlast = { half: 20, tall: 34, warn: 1.25, live: 0.14, hit: 14, ramp: ROSE };
const PETALS = [-0.95, 0.95, -0.55, 0.55, -0.18, 0.18] as const;

function petal(lean: number, tall: number, open: number, back: number): void {
  const tip = Math.sin(lean * (0.4 + 1.1 * open)) * tall;
  const up = -Math.cos(lean * (0.4 + 1.1 * open)) * tall;
  const side = 2.4;
  polygon(
    [
      [-side - 0.6, 0],
      [tip * 0.5 - side, up * 0.6],
      [tip * 1.08, up * 1.08],
      [tip * 0.5 + side, up * 0.6],
      [side + 0.6, 0],
    ],
    MIRROR_INK,
  );
  polygon(
    [
      [-side, 0],
      [tip * 0.5 - side * 0.8, up * 0.6],
      [tip, up],
      [tip * 0.5 + side * 0.8, up * 0.6],
      [side, 0],
    ],
    ROSE[back],
  );
  hairline(0, 0, tip * 0.9, up * 0.9, ROSE[Math.min(4, back + 1)]);
}

function drawBud(x: number, k: number, t: number): void {
  const beat = 0.5 + 0.5 * Math.sin(t * (6 + 22 * k));
  place(x, GROUND);
  ellipseRing(0, 0, BLOOM.half, 3, ROSE[3], 0.5 + 0.5 * k);
  PETALS.forEach((lean, i) => petal(lean, 9 + 5 * k, k, i < 2 ? 1 : i < 4 ? 2 : 3));
  disc(0, -4 - 3 * k, 1.6 + 2 * k * beat, ROSE[4], 1);
  glow(0, -6, 18 + 12 * k, ROSE[2], 0.3 + 0.4 * k * beat);
  place();
}

export function lotusMine(e: Enemy, x: number): void {
  let t = 0;
  floorBlast(e, x, BLOOM);
  game.fx.push({
    update(dt) {
      t += dt;
      return t < BLOOM.warn;
    },
    draw: () => drawBud(x, clamp(t / BLOOM.warn), t),
  });
}
