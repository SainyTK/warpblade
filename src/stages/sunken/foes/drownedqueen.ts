import { floorWave, paintedFoe, shootFan } from "../../../game/enemies/moveset";
import { shake } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave, ShotSpec } from "../../../types/foeMoves";
import { COURT_LIGHT, PEARL, TIDE } from "../colors";

const SPLASH: FloorWave = { speed: 180, reach: 120, tall: 13, half: 7, hit: 11, ramp: TIDE };
const PEARLS: ShotSpec = { look: { style: "orb", ramp: PEARL, size: 4.5 }, speed: 120, hit: 10, homing: 0.4, life: 3 };

function splash(e: Enemy): void {
  shake(0.3, 3);
  floorWave(e, SPLASH, 1, 18);
  floorWave(e, SPLASH, -1, 18);
}

export const drownedqueen = paintedFoe({
  body: { half: 15, tall: 72 },
  role: "brute",
  light: COURT_LIGHT,
  gait: { style: "march", speed: 38, keep: 60 },
  attacks: [
    {
      id: "thrust",
      color: "gold",
      reach: [0, 104],
      wind: 0.64,
      lasts: 0.4,
      rest: 0.8,
      cool: [0.9, 1.6],
      lean: -12,
      pushes: [{ from: 0, to: 0.12, vx: 160 }],
      strikes: [{ from: 0.02, to: 0.18, box: [0, -44, 74, -20], hit: 16 }],
    },
    {
      id: "sweep",
      color: "gold",
      reach: [0, 92],
      wind: 0.78,
      lasts: 0.4,
      rest: 0.9,
      cool: [1, 1.8],
      pushes: [{ from: 0, to: 0.16, vx: 110 }],
      strikes: [{ from: 0.02, to: 0.2, box: [-10, -20, 70, 0], hit: 15 }],
    },
    {
      id: "pearls",
      color: "gold",
      reach: [70, 280],
      wind: 0.8,
      lasts: 0.5,
      rest: 0.7,
      cool: [1.4, 2.2],
      cues: [{ at: 0.04, play: (e) => shootFan(e, PEARLS, [26, 54], 5, 0.9) }],
    },
    {
      id: "dive",
      color: "red",
      phase: 2,
      reach: [40, 240],
      wind: 0.8,
      lasts: 0.95,
      rest: 1.1,
      cool: [1.6, 2.4],
      leap: { height: 52, until: 0.66 },
      strikes: [{ from: 0.52, to: 0.78, box: [-20, -50, 20, 0], hit: 20 }],
      cues: [{ at: 0.66, play: splash }],
    },
    {
      id: "glide",
      color: "red",
      phase: 3,
      reach: [70, 300],
      wind: 0.75,
      lasts: 0.75,
      rest: 0.9,
      cool: [1.6, 2.4],
      lean: -24,
      pushes: [{ from: 0, to: 0.66, vx: 360 }],
      strikes: [{ from: 0, to: 0.66, box: [-16, -46, 70, -14], hit: 18 }],
    },
  ],
});
