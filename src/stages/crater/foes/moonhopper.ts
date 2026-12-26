import { floorBlast, floorWave, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, FloorWave } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { STAR } from "../colors";

const AIRTIME = 0.72;
const SLAM: FloorBlast = { half: 17, tall: 16, warn: AIRTIME, live: 0.1, hit: 17, ramp: STAR };
const QUAKE: FloorWave = { speed: 150, reach: 46, tall: 10, half: 5, hit: 9, ramp: STAR };

function quake(e: Enemy): void {
  floorWave(e, QUAKE, 1, 18);
  floorWave(e, QUAKE, -1, 18);
}

export const moonhopper = paintedFoe({
  body: { half: 9, tall: 32 },
  role: "fighter",
  light: hex("#fff0c0"),
  gait: { style: "hop", speed: 92, rise: 190, every: 1.05, keep: 34 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 44],
      wind: 0.6,
      lasts: 0.35,
      rest: 0.75,
      cool: [1.3, 2.2],
      lean: -8,
      pushes: [{ from: 0, to: 0.12, vx: 150 }],
      strikes: [{ from: 0.02, to: 0.16, box: [0, -28, 31, -4], hit: 14 }],
    },
    {
      id: "drop",
      color: "red",
      reach: [44, 150],
      weight: 1.3,
      wind: 0.55,
      lasts: 0.9,
      rest: 1.1,
      cool: [2.4, 3.6],
      leap: { height: 118, until: AIRTIME, ahead: -10 },
      cues: [
        { at: 0, play: (e) => floorBlast(e, hero.x, SLAM) },
        { at: AIRTIME, play: quake },
      ],
    },
  ],
});
