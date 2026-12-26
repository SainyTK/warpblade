import { paintedFoe, rainShot } from "../../../game/enemies/moveset";
import type { ShotSpec } from "../../../types/foeMoves";
import { BONE_RAMP, GRAVE_LIGHT } from "../colors";

const FEMUR: ShotSpec = {
  look: { style: "bone", ramp: BONE_RAMP, size: 5 },
  speed: 90,
  hit: 11,
  gravity: 380,
  bounces: 1,
};
const CLAWS = 10;

export const ribcrow = paintedFoe({
  body: { half: 12, tall: 20 },
  role: "flyer",
  light: GRAVE_LIGHT,
  gait: { style: "float", speed: 92, height: 46, orbit: 12, bob: 5 },
  attacks: [
    {
      id: "drop",
      color: "gold",
      reach: [0, 30],
      lift: 130,
      wind: 0.6,
      lasts: 0.35,
      rest: 0.9,
      cool: [1.6, 2.6],
      tracks: true,
      cues: [{ at: 0.02, play: (e) => rainShot(e, FEMUR, e.x, e.y + CLAWS) }],
    },
    {
      id: "spear",
      color: "gold",
      reach: [30, 120],
      lift: 120,
      weight: 0.6,
      wind: 0.6,
      lasts: 0.44,
      rest: 0.8,
      cool: [1.6, 2.6],
      lean: -24,
      pushes: [{ from: 0, to: 0.36, home: 240 }],
      strikes: [{ from: 0, to: 0.36, box: [-8, -7, 15, 8], hit: 11 }],
    },
  ],
});
