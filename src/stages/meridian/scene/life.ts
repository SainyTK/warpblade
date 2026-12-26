import { DEPTH, type Depth } from "../../../constants/depth";
import { GROUND, W } from "../../../constants/stage";
import { disc, glow, hairline, place, viewX } from "../../../engine/frame";
import type { Point } from "../../../types/world";
import { ramp } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";
import { BRASS } from "../inks";
import { drawGear, type GearLook } from "../machinery/gear";

const SUN = { x: 435, y: 80, reach: 120, color: 0xff9a50 } as const;
const DIALS: readonly Point[] = [
  { x: 177, y: 67 },
  { x: 574, y: 60 },
];
const LAMPLIGHT = 0xffd890;
const FAR_STACKS: readonly Point[] = [
  { x: 27, y: 44 },
  { x: 127, y: 71 },
  { x: 328, y: 85 },
  { x: 450, y: 68 },
  { x: 624, y: 49 },
];
const SMOKE = { puffs: 6, rise: 4.5, tall: 30, color: 0xc88a88 } as const;
const DARK_BRASS: GearLook = {
  ramp: ramp(["#140a14", "#23121e", "#3a2028", "#4c2c2c", "#7a4c34"]),
  ink: 0x100812,
  teeth: 14,
};
const PENDULUM = { long: 92, swing: 0.34, pace: 1.3, disc: 10, rays: 12 } as const;
const PENDULUMS = [150, 470] as const;
const LAMP = { every: 176, up: 46 } as const;

function smoke(t: number): void {
  FAR_STACKS.forEach(({ x, y }, stack) => {
    for (let i = 0; i < SMOKE.puffs; i++) {
      const u = (t * (SMOKE.rise / SMOKE.tall) + i / SMOKE.puffs + grain(stack, 3)) % 1;
      const drift = u * u * 14 + Math.sin(t + i + stack) * 1.4;
      disc(x + drift, y - u * SMOKE.tall, 1.4 + u * 4, SMOKE.color, 0.3 * (1 - u));
    }
  });
}

function pendulum(x: number, i: number, t: number): void {
  const a = Math.sin(t * PENDULUM.pace + i * 1.6) * PENDULUM.swing;
  const [ex, ey] = [x + Math.sin(a) * PENDULUM.long, Math.cos(a) * PENDULUM.long];
  const { ramp: dark } = DARK_BRASS;
  for (const [off, c] of [
    [-1, dark[0]],
    [-0.5, dark[2]],
    [0, dark[3]],
    [0.5, dark[1]],
  ] as const) {
    hairline(x + off, 0, ex + off, ey, c);
  }
  disc(ex, ey, PENDULUM.disc + 1, dark[0], 1);
  disc(ex, ey, PENDULUM.disc, dark[3], 1);
  disc(ex, ey, PENDULUM.disc - 1, dark[1], 1);
  disc(ex, ey, PENDULUM.disc - 2, dark[2], 1);
  for (let i = 0; i < PENDULUM.rays; i++) {
    const ray = a + (i / PENDULUM.rays) * TAU;
    const [rx, ry] = [Math.cos(ray), Math.sin(ray)];
    hairline(ex + rx * 3, ey + ry * 3, ex + rx * 6.5, ey + ry * 6.5, dark[i % 2 ? 3 : 1]);
  }
  disc(ex, ey, 2.4, dark[3], 1);
  disc(ex - 0.5, ey - 0.5, 1.2, dark[4], 1);
}

export function drawCityWork(depth: Depth, t: number): void {
  if (depth === DEPTH.sky) {
    glow(SUN.x, SUN.y, SUN.reach, SUN.color, 0.2 + Math.sin(t * 0.6) * 0.02);
    return;
  }
  if (depth === DEPTH.far) {
    smoke(t);
    DIALS.forEach(({ x, y }, i) => {
      glow(x, y, 22, LAMPLIGHT, 0.32 + Math.sin(t * 2 + i) * 0.03);
    });
    return;
  }
  if (depth === DEPTH.mid) {
    PENDULUMS.forEach((x, i) => {
      pendulum(x, i, t);
    });
    return;
  }
  if (depth === DEPTH.near) {
    drawGear(96, GROUND + 6, 26, t * 0.35, DARK_BRASS);
    drawGear(132, GROUND + 4, 15, -t * 0.6, DARK_BRASS);
    drawGear(410, GROUND + 7, 24, -t * 0.4, DARK_BRASS);
  }
}

export function drawCityLight(t: number): void {
  const from = viewX();
  place(-from);
  const first = Math.floor(from / LAMP.every);
  for (let n = first; n * LAMP.every < from + W + LAMP.every; n++) {
    const x = n * LAMP.every + LAMP.every / 2;
    glow(x, GROUND - 2, 34, BRASS[3], 0.1 + Math.sin(t * 3 + n) * 0.02);
  }
  place();
}
