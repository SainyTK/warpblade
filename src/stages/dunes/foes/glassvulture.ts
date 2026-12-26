import { paintedFoe, shootFan } from "../../../game/enemies/moveset";
import type { ShotSpec } from "../../../types/foeMoves";
import { GLASS_RAMP, NOON } from "../colors";
import { shadedByNoon } from "./noonWard";

const FEATHER: ShotSpec = { look: { style: "needle", ramp: GLASS_RAMP, size: 3.4 }, speed: 175, hit: 9 };
const FEATHERS = 3;
const FAN = 0.62;

export const glassvulture = paintedFoe({
  body: { half: 14, tall: 22 },
  role: "flyer",
  light: NOON,
  gait: { style: "float", speed: 66, height: 40, orbit: 58, bob: 6 },
  attacks: [
    {
      id: "dive",
      color: "gold",
      reach: [16, 100],
      lift: 110,
      wind: 0.6,
      lasts: 0.44,
      rest: 0.8,
      cool: [1.6, 2.6],
      lean: -26,
      pushes: [{ from: 0, to: 0.36, home: 235 }],
      strikes: [{ from: 0, to: 0.36, box: [-10, -8, 14, 12], hit: 12 }],
    },
    {
      id: "shed",
      color: "gold",
      reach: [0, 130],
      lift: 120,
      weight: 0.8,
      wind: 0.68,
      lasts: 0.4,
      rest: 0.7,
      cool: [1.8, 2.8],
      cues: [{ at: 0.04, play: (e) => shootFan(e, FEATHER, [6, 0], FEATHERS, FAN) }],
    },
  ],
  more: { takes: shadedByNoon },
});
