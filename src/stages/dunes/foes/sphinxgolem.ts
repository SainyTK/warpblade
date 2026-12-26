import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave } from "../../../types/foeMoves";
import { NOON, SAND_RAMP } from "../colors";
import { shadedByNoon } from "./noonWard";

const LANDS_AT = 0.42;
const SHOCK: FloorWave = { speed: 175, reach: 105, tall: 13, half: 8, hit: 13, ramp: SAND_RAMP };
const SHOCK_AHEAD = 26;

function shockBothWays(e: Enemy): void {
  floorWave(e, SHOCK, e.face, SHOCK_AHEAD);
  floorWave(e, SHOCK, -e.face, SHOCK_AHEAD);
}

export const sphinxgolem = paintedFoe({
  body: { half: 24, tall: 48 },
  role: "brute",
  light: NOON,
  gait: { style: "march", speed: 20, keep: 44 },
  attacks: [
    {
      id: "swat",
      color: "gold",
      reach: [0, 60],
      wind: 0.68,
      lasts: 0.45,
      rest: 0.9,
      cool: [1.4, 2.2],
      lean: -8,
      pushes: [{ from: 0, to: 0.12, vx: 90 }],
      strikes: [{ from: 0.03, to: 0.2, box: [10, -40, 50, 0], hit: 17 }],
    },
    {
      id: "crash",
      color: "red",
      reach: [20, 130],
      wind: 0.95,
      lasts: 0.85,
      rest: 1.3,
      cool: [2.4, 3.6],
      leap: { height: 34, until: LANDS_AT, ahead: -18 },
      strikes: [{ from: 0.34, to: 0.52, box: [-20, -34, 34, 0], hit: 22 }],
      cues: [{ at: LANDS_AT, play: shockBothWays }],
    },
  ],
  more: { takes: shadedByNoon, material: "armour" },
});
