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

/** each layer of a flame: how wide and tall it is beside the whole, and its shade; its heart sits low */
const FLAME_LAYERS = [
  { wide: 1.7, tall: 1, shade: 1 },
  { wide: 1.35, tall: 0.86, shade: 2 },
  { wide: 0.95, tall: 0.62, shade: 3 },
  { wide: 0.5, tall: 0.36, shade: 5 },
] as const;

/** a wild tongue of burning light: it runs into its neighbours at the foot, bends as it climbs and sheds sparks */
export function drawFlame(x: number, h: number, seed: number, t: number, look: StrikeLook): void {
  const reach = h * (0.6 + 0.6 * grain(seed, 4));
  const bend = Math.sin(t * 17 + seed * 1.7) * 3 + (grain(seed, 3) - 0.5) * 7;
  for (const { wide, tall, shade } of FLAME_LAYERS) {
    const w = FOOT * wide;
    const top = reach * tall;
    polygon(
      [
        [x - w, GROUND + 1],
        [x - w * 0.72, GROUND - top * 0.22],
        [x - w * 0.5 - bend * 0.35, GROUND - top * 0.5],
        [x + bend * 0.2, GROUND - top * 0.72],
        [x + bend * tall, GROUND - top],
        [x + w * 0.42 + bend * 0.25, GROUND - top * 0.58],
        [x + w * 0.5 - bend * 0.3, GROUND - top * 0.34],
        [x + w, GROUND + 1],
      ],
      look.ramp[shade],
    );
  }
  for (let i = 0; i < 2; i++) {
    const lift = (t * 3 + grain(seed, i + 9)) % 1;
    px(x + bend + (grain(i, seed) - 0.5) * 9, GROUND - reach * (0.8 + 0.5 * lift), look.ramp[4], 1 - lift);
  }
  glow(x, GROUND - reach * 0.35, 13, look.ramp[3], 0.28);
}
