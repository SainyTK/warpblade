import { paintedFoe, shootFan } from "../../../game/enemies/moveset";
import type { ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { STAR } from "../colors";
import { markChart, openChart } from "./effects/starChart";

const SPARK: ShotSpec = { look: { style: "star", ramp: STAR, size: 3.6 }, speed: 165, hit: 10, life: 1.5 };

export const starreader = paintedFoe({
  body: { half: 9, tall: 34 },
  role: "caster",
  light: hex("#ffe070"),
  gait: { style: "march", speed: 26, keep: 118, back: 76 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 140],
      lift: 70,
      wind: 0.6,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.8, 2.8],
      cues: [{ at: 0.03, play: (e) => shootFan(e, SPARK, [14, 24], 3, 0.62) }],
    },
    {
      id: "chart",
      color: "red",
      reach: [30, 200],
      lift: 90,
      wind: 0.6,
      lasts: 1.9,
      rest: 1,
      cool: [3.2, 4.6],
      cues: [
        { at: 0, play: openChart },
        { at: 0.02, play: markChart },
        { at: 0.42, play: markChart },
        { at: 0.82, play: markChart },
      ],
    },
  ],
});
