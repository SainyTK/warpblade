import { paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { RAMPS, vfx } from "../../../vfx";
import { ROSE_LIGHT } from "../colors";
import { warpFoe } from "../warp";

const SLIPS_AT = 0.18;
const BACK = 36;
const CHEST = 18;
const LEDGE = 6;

function slipBehind(e: Enemy): void {
  const side = Math.sign(hero.x - e.x) || e.face;
  warpFoe(e, hero.x + side * BACK, e.y, CHEST, RAMPS.magenta);
}

const cut = (e: Enemy, from: number, to: number): void =>
  vfx({
    kind: "arc",
    x: e.x + e.face * 8,
    y: e.y - CHEST,
    face: e.face,
    ramp: RAMPS.magenta,
    radius: 28,
    from,
    to,
    width: 8,
    squash: 0.6,
    life: 0.2,
  });

export const warpdancer = paintedFoe({
  body: { half: 8, tall: 34 },
  role: "fighter",
  light: ROSE_LIGHT,
  gait: { style: "march", speed: 66, keep: 58, back: 36 },
  attacks: [
    {
      id: "behind",
      color: "gold",
      reach: [24, 140],
      lift: LEDGE,
      wind: 0.7,
      lasts: 0.34,
      rest: 0.8,
      cool: [2.1, 3.3],
      warns: [{ at: SLIPS_AT, play: slipBehind }],
      pushes: [{ from: 0, to: 0.1, vx: 150 }],
      strikes: [{ from: 0, to: 0.16, box: [-2, -32, 33, -2], hit: 10 }],
      cues: [{ at: 0.01, play: (e) => cut(e, -110, 40) }],
    },
    {
      id: "spin",
      color: "red",
      reach: [0, 64],
      weight: 0.8,
      wind: 0.62,
      lasts: 0.84,
      rest: 1,
      cool: [2.6, 3.8],
      pushes: [{ from: 0, to: 0.72, vx: 105 }],
      strikes: [
        { from: 0, to: 0.3, box: [-27, -34, 28, -4], hit: 9 },
        { from: 0.4, to: 0.7, box: [-27, -34, 28, -4], hit: 9 },
      ],
      cues: [0.01, 0.2, 0.4, 0.58].map((at, i) => ({ at, play: (e) => cut(e, i % 2 ? 60 : -120, i % 2 ? 240 : 60) })),
    },
  ],
});
