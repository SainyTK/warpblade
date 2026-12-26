import { paintedFoe, shootFan } from "../../../game/enemies/moveset";
import type { ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { GLASS } from "../colors";

const SHARD: ShotSpec = { look: { style: "needle", ramp: GLASS, size: 4 }, speed: 190, hit: 11, life: 1.6 };

export const glasstwin = paintedFoe({
  body: { half: 9, tall: 44 },
  role: "brute",
  light: hex("#ff9ad0"),
  gait: { style: "march", speed: 62, keep: 38, back: 20 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 58],
      wind: 0.56,
      lasts: 0.56,
      rest: 0.7,
      cool: [0.9, 1.6],
      lean: -8,
      pushes: [
        { from: 0, to: 0.12, vx: 200 },
        { from: 0.27, to: 0.38, vx: 170 },
      ],
      strikes: [
        { from: 0.02, to: 0.14, box: [2, -34, 34, 0], hit: 13 },
        { from: 0.28, to: 0.42, box: [0, -56, 30, -8], hit: 14 },
      ],
    },
    {
      id: "pierce",
      color: "gold",
      reach: [54, 140],
      wind: 0.6,
      lasts: 0.42,
      rest: 0.8,
      cool: [1.2, 2],
      pushes: [{ from: 0, to: 0.26, vx: 400 }],
      strikes: [{ from: 0, to: 0.26, box: [-8, -36, 44, -14], hit: 15 }],
    },
    {
      id: "shards",
      color: "gold",
      reach: [70, 200],
      phase: 2,
      wind: 0.6,
      lasts: 0.4,
      rest: 0.7,
      cool: [1.6, 2.4],
      cues: [{ at: 0.03, play: (e) => shootFan(e, SHARD, [18, 28], 3, 0.4) }],
    },
  ],
  more: { material: "armour" },
});
