import { paintedFoe, shootFan } from "../../../game/enemies/moveset";
import type { ShotSpec } from "../../../types/foeMoves";
import { LIGHTS, SILVER } from "../inks";

const KNIFE: ShotSpec = {
  look: { style: "needle", ramp: SILVER, size: 4 },
  speed: 200,
  hit: 7,
};
const ARC = { half: 0.3, speed: 270, dip: 100 } as const;

export const trapezetwin = paintedFoe({
  body: { half: 9, tall: 36 },
  role: "flyer",
  light: LIGHTS.rose,
  gait: { style: "float", speed: 80, height: 34, orbit: 78, bob: 7 },
  attacks: [
    {
      id: "knife",
      color: "gold",
      reach: [30, 150],
      lift: 110,
      wind: 0.56,
      lasts: 0.36,
      rest: 0.6,
      cool: [2.4, 3.4],
      cues: [{ at: 0.02, play: (e) => shootFan(e, KNIFE, [20, 6], 3, 0.32) }],
    },
    {
      id: "swing",
      color: "red",
      reach: [30, 130],
      lift: 110,
      wind: 0.76,
      lasts: ARC.half * 2 + 0.12,
      rest: 0.8,
      cool: [2, 3],
      lean: -40,
      pushes: [
        { from: 0, to: ARC.half, vx: ARC.speed, vy: ARC.dip },
        { from: ARC.half, to: ARC.half * 2, vx: ARC.speed, vy: -ARC.dip },
      ],
      strikes: [{ from: 0, to: ARC.half * 2, box: [-8, -14, 27, 14], hit: 16 }],
    },
  ],
});
