import { callFoes, paintedFoe, shootFan } from "../../../game/enemies/moveset";
import type { ShotSpec } from "../../../types/foeMoves";
import { GLASS_RAMP, NOON } from "../colors";

const SCARAB: ShotSpec = { look: { style: "petal", ramp: GLASS_RAMP, size: 4 }, speed: 155, hit: 11 };
const SCARABS = 3;
const FAN = 0.5;

export const scarabvizier = paintedFoe({
  body: { half: 13, tall: 60 },
  role: "brute",
  light: NOON,
  gait: { style: "march", speed: 30, keep: 64, back: 26 },
  attacks: [
    {
      id: "sweep",
      color: "gold",
      reach: [0, 84],
      wind: 0.64,
      lasts: 0.44,
      rest: 0.7,
      cool: [1, 1.7],
      lean: -14,
      pushes: [{ from: 0, to: 0.12, vx: 130 }],
      strikes: [{ from: 0.03, to: 0.2, box: [2, -30, 62, 0], hit: 16 }],
    },
    {
      id: "scarabs",
      color: "gold",
      reach: [60, 230],
      wind: 0.62,
      lasts: 0.4,
      rest: 0.6,
      cool: [1.2, 2],
      cues: [{ at: 0.03, play: (e) => shootFan(e, SCARAB, [22, 34], SCARABS, FAN) }],
    },
    {
      id: "wings",
      color: "red",
      reach: [40, 200],
      phase: 2,
      wind: 0.85,
      lasts: 0.6,
      rest: 1,
      cool: [1.4, 2.2],
      lean: -20,
      pushes: [{ from: 0, to: 0.46, vx: 330 }],
      strikes: [{ from: 0, to: 0.46, box: [-10, -42, 24, 0], hit: 18 }],
    },
    {
      id: "brood",
      color: "gold",
      reach: [0, 52],
      weight: 0.7,
      phase: 2,
      wind: 0.7,
      lasts: 0.45,
      rest: 0.9,
      cool: [1.6, 2.4],
      strikes: [{ from: 0, to: 0.16, box: [-34, -44, 34, 0], hit: 14 }],
      cues: [{ at: 0.05, play: (e) => callFoes(e, { type: "scarabling", count: 2, spread: 46, most: 3 }) }],
    },
  ],
  more: { material: "armour" },
});
