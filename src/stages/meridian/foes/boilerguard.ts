import { floorBlast, paintedFoe } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast } from "../../../types/foeMoves";
import { FURNACE, LIGHTS } from "../inks";
import { onFall } from "./onFall";
import { steamCloud } from "./steam";

const VENT_REACH = 34;
const BOILER_BLAST: FloorBlast = { half: 30, tall: 44, warn: 1, live: 0.2, hit: 16, ramp: FURNACE };

const boilerBlows = (e: Enemy): void => floorBlast(e, e.x, BOILER_BLAST);

export const boilerguard = paintedFoe({
  body: { half: 13, tall: 34 },
  role: "guard",
  light: LIGHTS.furnace,
  gait: { style: "march", speed: 24, keep: 32, back: 14 },
  guards: true,
  attacks: [
    {
      id: "slam",
      color: "gold",
      reach: [0, 44],
      wind: 0.66,
      lasts: 0.36,
      rest: 0.8,
      cool: [1.3, 2.2],
      lean: -8,
      pushes: [{ from: 0, to: 0.12, vx: 140 }],
      strikes: [{ from: 0.03, to: 0.18, box: [0, -30, 23, 0], hit: 15 }],
    },
    {
      id: "vent",
      color: "red",
      reach: [0, 40],
      weight: 0.8,
      wind: 0.85,
      lasts: 0.55,
      rest: 1,
      cool: [2.2, 3.2],
      strikes: [{ from: 0, to: 0.36, box: [-VENT_REACH, -38, VENT_REACH, 0], hit: 16 }],
      cues: [{ at: 0, play: (e) => steamCloud(e, VENT_REACH) }],
    },
  ],
  always: (e) => onFall(e, boilerBlows),
  more: { material: "armour" },
});
