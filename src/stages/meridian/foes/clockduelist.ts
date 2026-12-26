import { paintedFoe, shootFan } from "../../../game/enemies/moveset";
import type { ShotSpec } from "../../../types/foeMoves";
import { ramp } from "../../../utils/color";
import { LIGHTS } from "../inks";

const HOUR_HAND: ShotSpec = {
  look: { style: "needle", ramp: ramp(["#3a2410", "#8a5a20", "#e8b048", "#fff0b0", "#ffffff"]), size: 6 },
  speed: 210,
  hit: 11,
};

export const clockduelist = paintedFoe({
  body: { half: 10, tall: 52 },
  role: "brute",
  light: LIGHTS.moon,
  gait: { style: "march", speed: 46, keep: 58, back: 30 },
  attacks: [
    {
      id: "lunge",
      color: "gold",
      reach: [20, 104],
      wind: 0.5,
      lasts: 0.4,
      rest: 0.55,
      cool: [0.8, 1.4],
      lean: -16,
      pushes: [{ from: 0, to: 0.15, vx: 300 }],
      strikes: [{ from: 0, to: 0.18, box: [0, -40, 62, -22], hit: 14 }],
    },
    {
      id: "cross",
      color: "gold",
      reach: [0, 52],
      wind: 0.6,
      lasts: 0.44,
      rest: 0.6,
      cool: [0.9, 1.5],
      pushes: [{ from: 0, to: 0.1, vx: 120 }],
      strikes: [{ from: 0.02, to: 0.18, box: [-6, -50, 47, 0], hit: 15 }],
    },
    {
      id: "throw",
      color: "gold",
      phase: 2,
      reach: [70, 190],
      wind: 0.56,
      lasts: 0.4,
      rest: 0.6,
      cool: [1, 1.7],
      cues: [{ at: 0.02, play: (e) => shootFan(e, HOUR_HAND, [18, 34], 3, 0.42) }],
    },
  ],
  more: { material: "armour" },
});
