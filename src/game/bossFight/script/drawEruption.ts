import { SCRIPT, STRIKE_HEIGHT, STRIKE_LOOK } from "../../../constants/bossScript";
import { GROUND } from "../../../constants/stage";
import { glow, line, place, polygon } from "../../../engine/frame";
import type { StrikeShape } from "../../../types/bossFight";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import type { StrikeLook } from "../../enemies/abyss/strikeLook";
import type { Column, StrikeCast } from "./cast";
import { MATTER } from "./matter";

const L = STRIKE_LOOK;

function heightShare(age: number): number {
  if (age < L.rise) return age / L.rise;
  if (age < L.rise + L.stand) return 1;
  return Math.max(0, 1 - (age - L.rise - L.stand) / L.sink);
}

/** a bar of light at head height */
function drawHigh(x: number, k: number, look: StrikeLook): void {
  const half = SCRIPT.column / 2;
  const y = GROUND - STRIKE_HEIGHT.high;
  const depth = 10 * k;
  polygon(
    [
      [x - half, y],
      [x + half, y],
      [x + half, y - depth],
      [x - half, y - depth],
    ],
    look.ramp[3],
  );
  line(x - half, y, x + half, y, WHITE, k);
  line(x - half, y - 1, x + half, y - 1, look.ramp[5], k);
  line(x - half, y - depth, x + half, y - depth, look.ramp[1], k);
  glow(x, y - 3, 12, look.ramp[3], 0.4 * k);
}

const fullHeight = (shape: StrikeShape, seed: number): number =>
  shape === "low" ? STRIKE_HEIGHT.low + 3 : STRIKE_HEIGHT.tall * (0.72 + 0.28 * grain(seed, 5));

export function drawEruption(cast: StrikeCast, column: Column, shape: StrikeShape): void {
  const age = cast.t - column.at;
  const share = age < 0 ? 0 : heightShare(age);
  if (share <= 0) return;
  place();
  const matter = MATTER[cast.matter];
  const look = matter.look(cast.light);
  if (shape === "high") {
    drawHigh(column.x, share, look);
    return;
  }
  const seed = Math.round(column.x);
  const standing = { x: column.x, h: fullHeight(shape, seed) * share, seed, share, rising: age < L.rise, t: cast.t };
  const draw = shape === "tall" ? (matter.drawTall ?? matter.draw) : matter.draw;
  draw(standing, look);
}
