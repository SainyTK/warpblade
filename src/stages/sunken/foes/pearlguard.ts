import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import { hex, ramp } from "../../../utils/color";

const TIDE = ramp(["#0c2a3a", "#1c6074", "#4cb8b8", "#a8f0e4", "#f0fffa"]);

export const pearlguard = paintedFoe({
  body: { half: 10, tall: 30 },
  role: "guard",
  light: hex("#7fe0d0"),
  gait: { style: "march", speed: 26, keep: 34, back: 16 },
  guards: true,
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 46],
      wind: 0.62,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.2, 2],
      lean: -8,
      pushes: [{ from: 0, to: 0.1, vx: 110 }],
      strikes: [{ from: 0.04, to: 0.18, box: [2, -26, 34, 0], hit: 13 }],
    },
    {
      id: "bash",
      color: "red",
      reach: [50, 110],
      weight: 0.4,
      wind: 0.75,
      lasts: 0.55,
      rest: 1,
      cool: [3.2, 4.6],
      lean: -16,
      pushes: [{ from: 0, to: 0.42, vx: 210 }],
      strikes: [{ from: 0, to: 0.42, box: [0, -28, 16, 0], hit: 9 }],
      cues: [
        {
          at: 0.42,
          play: (e) => floorWave(e, { speed: 150, reach: 60, tall: 12, half: 6, hit: 8, ramp: TIDE }, e.face, 12),
        },
      ],
    },
  ],
  more: { material: "armour" },
});
