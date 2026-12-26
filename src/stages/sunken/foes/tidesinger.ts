import { floorBlast, paintedFoe, shootFan } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { FloorBlast } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { SONG, TIDE } from "../colors";
import { mendCourt } from "./mendCourt";

const GEYSER: FloorBlast = { half: 13, tall: 58, warn: 1.05, live: 0.22, hit: 9, ramp: TIDE };
const GEYSERS = [-46, 0, 46] as const;

export const tidesinger = paintedFoe({
  body: { half: 9, tall: 34 },
  role: "caster",
  light: hex("#ffd98a"),
  gait: { style: "float", speed: 56, height: 20, orbit: 112, bob: 6 },
  attacks: [
    {
      id: "strings",
      color: "gold",
      reach: [36, 200],
      lift: 100,
      wind: 0.62,
      lasts: 0.4,
      rest: 0.6,
      cool: [1.8, 2.8],
      cues: [
        {
          at: 0.02,
          play: (e) =>
            shootFan(e, { look: { style: "needle", ramp: SONG, size: 4 }, speed: 150, hit: 7 }, [14, 4], 3, 0.44),
        },
      ],
    },
    {
      id: "hymn",
      color: "red",
      reach: [0, 220],
      lift: 120,
      weight: 0.8,
      wind: 1,
      lasts: 0.7,
      rest: 0.9,
      cool: [5, 6.5],
      warns: [
        {
          at: 0,
          play: (e) => {
            for (const aside of GEYSERS) {
              floorBlast(e, hero.x + aside, GEYSER);
            }
          },
        },
      ],
      cues: [{ at: 0.05, play: mendCourt }],
    },
  ],
});
