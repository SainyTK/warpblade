import { GROUND } from "../../../constants/stage";
import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import { dust, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { GOLDEN, VIOLET_LIGHT } from "../colors";

const TREMOR = { speed: 170, reach: 96, tall: 13, half: 7, hit: 15, ramp: GOLDEN } as const;
const TREMOR_FROM = 22;
const STAMP_AT = [0, 0.26, 0.52, 0.78] as const;

function stomp(e: Enemy): void {
  floorWave(e, TREMOR, 1, TREMOR_FROM);
  floorWave(e, TREMOR, -1, TREMOR_FROM);
  shake(0.25, 3);
  sfx.boom();
}

const stamp = (e: Enemy): void => {
  dust(e.x - e.face * 20, GROUND, 5, -e.face);
  shake(0.1, 1.4);
};

export const beetlejugger = paintedFoe({
  body: { half: 24, tall: 34 },
  role: "brute",
  light: VIOLET_LIGHT,
  gait: { style: "march", speed: 20, keep: 42 },
  attacks: [
    {
      id: "toss",
      color: "gold",
      reach: [0, 60],
      wind: 0.72,
      lasts: 0.42,
      rest: 0.95,
      cool: [1.6, 2.4],
      lean: -10,
      pushes: [{ from: 0, to: 0.12, vx: 110 }],
      strikes: [{ from: 0.02, to: 0.2, box: [4, -60, 42, 0], hit: 18 }],
    },
    {
      id: "charge",
      color: "red",
      reach: [64, 210],
      wind: 0.95,
      lasts: 0.95,
      rest: 1.5,
      cool: [2.6, 3.6],
      lean: -16,
      warns: STAMP_AT.map((at) => ({ at, play: stamp })),
      pushes: [{ from: 0, to: 0.82, vx: 260 }],
      strikes: [{ from: 0, to: 0.82, box: [-14, -30, 42, 0], hit: 22 }],
      cues: STAMP_AT.slice(0, 3).map((at) => ({ at, play: stamp })),
    },
    {
      id: "stomp",
      color: "red",
      reach: [0, 46],
      weight: 0.7,
      wind: 0.82,
      lasts: 0.5,
      rest: 1,
      cool: [2.2, 3.2],
      strikes: [{ from: 0, to: 0.14, box: [-24, -18, 32, 0], hit: 18 }],
      cues: [{ at: 0, play: stomp }],
    },
  ],
  more: { material: "armour" },
});
