import { SCRIPT } from "../../../constants/bossScript";
import { GROUND } from "../../../constants/stage";
import { circle, glow, hairline, line, polygon, px } from "../../../engine/frame";
import { grain } from "../../../utils/grain";
import type { StrikeLook } from "../../enemies/abyss/strikeLook";

const FOOT = SCRIPT.column * 0.55;

interface Tongue {
  lean: number;
  tall: number;
  wide: number;
}

/** the side tongues first, so the middle one stands before them */
const TONGUES: readonly Tongue[] = [
  { lean: -1, tall: 0.66, wide: 0.62 },
  { lean: 1, tall: 0.74, wide: 0.62 },
  { lean: 0, tall: 1, wide: 0.8 },
];

/** a splash thrown up from the floor: three torn tongues leaning apart, a wet edge on each, and drops flung off them */
export function drawGout(x: number, h: number, seed: number, look: StrikeLook): void {
  TONGUES.forEach(({ lean, tall, wide }, i) => {
    const reach = h * tall * (0.85 + 0.3 * grain(seed, i));
    const foot = x + lean * FOOT * 0.5;
    const w = FOOT * wide;
    const tipX = foot + lean * (3 + reach * 0.16) + (grain(i, seed) - 0.5) * 3;
    const tipY = GROUND - reach;
    const shape = (grow: number): [number, number][] => [
      [foot - w - grow, GROUND + 1],
      [foot - w * 0.62 + lean - grow, GROUND - reach * 0.42],
      [tipX, tipY - grow],
      [foot + w * 0.62 + lean + grow, GROUND - reach * 0.36],
      [foot + w + grow, GROUND + 1],
    ];
    polygon(shape(1), look.outline);
    polygon(shape(0), look.ramp[lean ? 1 : 2]);
    line(foot - w * 0.5 + lean, GROUND - reach * 0.3, tipX, tipY + 2, look.ramp[3]);
    hairline(foot - w * 0.62 + lean, GROUND - reach * 0.4, tipX, tipY, look.ramp[4]);
    const fling = 4 + 7 * grain(seed, i + 5);
    const dropX = tipX + (lean || 0.4) * fling * 0.6;
    circle(dropX, tipY - fling * 0.5, 1.3, look.outline);
    px(dropX - 0.5, tipY - fling * 0.5 - 0.5, look.ramp[3]);
  });
  glow(x, GROUND - h * 0.7, 9, look.ramp[5], 0.22);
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
