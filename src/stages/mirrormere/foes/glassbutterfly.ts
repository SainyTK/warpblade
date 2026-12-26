import { paintedFoe, shoot } from "../../../game/enemies/moveset";
import type { ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { AMBER } from "../colors";

const PANE: ShotSpec = { look: { style: "needle", ramp: AMBER, size: 3.4 }, speed: 118, hit: 8, life: 1.9 };

export const glassbutterfly = paintedFoe({
  body: { half: 9, tall: 14 },
  role: "flyer",
  light: hex("#ff8a70"),
  gait: { style: "float", speed: 58, height: 26, orbit: 74, bob: 9 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [24, 130],
      lift: 100,
      wind: 0.6,
      lasts: 0.36,
      rest: 0.7,
      cool: [2.4, 3.6],
      lean: -14,
      cues: [{ at: 0.02, play: (e) => shoot(e, PANE, [8, 0]) }],
    },
  ],
});
