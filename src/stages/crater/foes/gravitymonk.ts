import { paintedFoe, shoot } from "../../../game/enemies/moveset";
import type { ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { VOID } from "../colors";
import { gravityWell } from "./effects/gravityWell";

const SPHERE: ShotSpec = {
  look: { style: "orb", ramp: VOID, size: 5 },
  speed: 82,
  hit: 10,
  life: 3,
  homing: 1.1,
};

export const gravitymonk = paintedFoe({
  body: { half: 9, tall: 30 },
  role: "caster",
  light: hex("#ffa030"),
  gait: { style: "float", speed: 46, height: 6, orbit: 98, bob: 4 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [30, 170],
      lift: 70,
      wind: 0.62,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.8, 2.8],
      cues: [{ at: 0.02, play: (e) => shoot(e, SPHERE, [16, 4]) }],
    },
    {
      id: "well",
      color: "red",
      reach: [0, 170],
      lift: 90,
      weight: 0.8,
      wind: 0.7,
      lasts: 1.3,
      rest: 1,
      cool: [3.8, 5.2],
      cues: [{ at: 0, play: gravityWell }],
    },
  ],
});
