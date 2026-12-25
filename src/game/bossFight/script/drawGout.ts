import { SCRIPT } from "../../../constants/bossScript";
import { GROUND } from "../../../constants/stage";
import { circle, fleck, glow, hairline, polygon, px } from "../../../engine/frame";
import { grain } from "../../../utils/grain";
import type { StrikeLook } from "../../enemies/abyss/strikeLook";

const FOOT = SCRIPT.column * 0.55;

/** a thick gout thrown up from the floor: heavy lobes that thin toward the head, a lit side and drops torn off it */
export function drawGout(x: number, h: number, seed: number, look: StrikeLook): void {
  const lobes = Math.max(3, Math.round(h / 6));
  const lobe = (i: number): readonly [x: number, y: number, r: number] => {
    const u = i / lobes;
    const sway = (grain(seed, i) - 0.5) * 5 * u;
    return [x + sway, GROUND - h * u, Math.max(1.4, FOOT * (1 - u * 0.72) + grain(i, seed) * 1.4)];
  };
  const all = Array.from({ length: lobes + 1 }, (_, i) => lobe(i));
  for (const [lx, ly, r] of all) circle(lx, ly, r + 0.8, look.outline);
  for (const [lx, ly, r] of all) circle(lx, ly, r, look.ramp[1]);
  for (const [lx, ly, r] of all) circle(lx - r * 0.2, ly - r * 0.15, r * 0.68, look.ramp[2]);
  for (const [lx, ly, r] of all) circle(lx - r * 0.38, ly - r * 0.3, r * 0.34, look.ramp[3]);
  for (const [lx, ly, r] of all) fleck(lx - r * 0.5, ly - r * 0.5, look.ramp[4]);
  for (let i = 0; i < 3; i++) {
    const side = i % 2 ? 1 : -1;
    const dx = side * (3 + 5 * grain(seed, i + 7));
    const dy = h * (0.7 + 0.45 * grain(i + 7, seed));
    circle(x + dx, GROUND - dy, 1.5, look.outline);
    px(x + dx - 0.5, GROUND - dy - 0.5, look.ramp[3]);
  }
  const [hx, hy] = all[lobes];
  glow(hx, hy, 9, look.ramp[5], 0.25);
}

/** a tongue of burning light, wide at the foot and torn at the tip */
export function drawFlame(x: number, h: number, seed: number, t: number, look: StrikeLook): void {
  const sway = Math.sin(t * 24 + seed) * 2 + (grain(seed, 3) - 0.5) * 4;
  const tongue = (w: number, tall: number, c: number): void =>
    polygon(
      [
        [x - w, GROUND + 1],
        [x - w * 0.9, GROUND - tall * 0.3],
        [x - w * 0.35 + sway * 0.4, GROUND - tall * 0.62],
        [x + sway, GROUND - tall],
        [x + w * 0.5 + sway * 0.4, GROUND - tall * 0.55],
        [x + w * 0.95, GROUND - tall * 0.24],
        [x + w, GROUND + 1],
      ],
      c,
    );
  tongue(FOOT + 1, h, look.ramp[2]);
  tongue(FOOT * 0.8, h * 0.82, look.ramp[3]);
  tongue(FOOT * 0.45, h * 0.58, look.ramp[5]);
  const lick = GROUND - h * (0.9 + 0.3 * grain(seed, 8));
  hairline(x + sway * 1.4, lick, x + sway, lick + 5, look.ramp[4], (u) => u);
  glow(x, GROUND - h * 0.4, 14, look.ramp[3], 0.4);
}
