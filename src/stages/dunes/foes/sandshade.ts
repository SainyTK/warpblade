import { floorBlast, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { FloorBlast } from "../../../types/foeMoves";
import { NOON, SAND_RAMP } from "../colors";
import { shadedByNoon } from "./noonWard";

const RISE_AT = 0.5;
const ERUPTION: FloorBlast = { half: 15, tall: 44, warn: RISE_AT, live: 0.14, hit: 15, ramp: SAND_RAMP };

export const sandshade = paintedFoe({
  body: { half: 9, tall: 32 },
  role: "fighter",
  light: NOON,
  gait: { style: "march", speed: 42, keep: 34 },
  attacks: [
    {
      id: "cross",
      color: "gold",
      reach: [0, 48],
      wind: 0.58,
      lasts: 0.36,
      rest: 0.75,
      cool: [1.2, 2],
      lean: -12,
      pushes: [{ from: 0, to: 0.12, vx: 150 }],
      strikes: [{ from: 0.02, to: 0.17, box: [0, -30, 32, 0], hit: 14 }],
    },
    {
      id: "ambush",
      color: "red",
      reach: [34, 160],
      wind: 0.6,
      lasts: 0.95,
      rest: 0.8,
      cool: [2.2, 3.4],
      leap: { height: 0, until: 0.44 },
      cues: [{ at: 0, play: (e) => floorBlast(e, hero.x, ERUPTION) }],
    },
  ],
  more: { takes: shadedByNoon },
});
