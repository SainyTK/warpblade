import { lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero, rng } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { COMET } from "../colors";

const SPARK: ShotSpec = {
  look: { style: "flame", ramp: COMET, size: 4.6 },
  speed: 0,
  gravity: 260,
  hit: 8,
};
const SCATTER = 34;

const throwSpark =
  (offset: number, seconds: number) =>
  (e: Enemy): void =>
    lob(e, SPARK, [10, 50], hero.x + offset + rng.range(-6, 6), seconds);

export const cometknight = paintedFoe({
  body: { half: 12, tall: 54 },
  role: "brute",
  light: hex("#6fe6e0"),
  gait: { style: "march", speed: 60, keep: 46, back: 22 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [20, 92],
      wind: 0.7,
      lasts: 0.4,
      rest: 0.7,
      cool: [1.3, 2],
      lean: -14,
      pushes: [{ from: 0, to: 0.14, vx: 290 }],
      strikes: [{ from: 0.02, to: 0.18, box: [8, -38, 48, -14], hit: 10 }],
    },
    {
      id: "sweep",
      color: "gold",
      reach: [0, 46],
      wind: 0.66,
      lasts: 0.36,
      rest: 0.75,
      cool: [1.4, 2.2],
      strikes: [{ from: 0.03, to: 0.18, box: [-6, -18, 43, 0], hit: 9 }],
    },
    {
      id: "volley",
      color: "red",
      reach: [96, 200],
      phase: 2,
      weight: 0.7,
      wind: 0.72,
      lasts: 0.7,
      rest: 0.8,
      cool: [1.8, 2.8],
      cues: [
        { at: 0.02, play: throwSpark(-SCATTER, 0.95) },
        { at: 0.2, play: throwSpark(0, 0.95) },
        { at: 0.38, play: throwSpark(SCATTER, 0.95) },
      ],
    },
  ],
  more: { material: "armour" },
});
