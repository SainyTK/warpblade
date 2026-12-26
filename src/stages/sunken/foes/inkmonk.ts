import { floorBlast, floorPool, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, FloorPool, ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { INK } from "../colors";

const POOL: FloorPool = { half: 15, seconds: 4, every: 0.9, hit: 5, ramp: INK };
const STROKE: FloorBlast = { half: 19, tall: 46, warn: 0.95, live: 0.2, hit: 15, ramp: INK };
const FLIGHT = 0.75;

const blob = (e: Enemy): ShotSpec => ({
  look: { style: "orb", ramp: INK, size: 4 },
  speed: 0,
  hit: 10,
  gravity: 420,
  ends: (x) => floorPool(e, x, POOL),
});

export const inkmonk = paintedFoe({
  body: { half: 10, tall: 28 },
  role: "caster",
  light: hex("#b89aff"),
  gait: { style: "march", speed: 30, keep: 104, back: 64 },
  attacks: [
    {
      id: "spit",
      color: "gold",
      reach: [40, 190],
      wind: 0.7,
      lasts: 0.4,
      rest: 0.7,
      cool: [2, 3],
      lean: -8,
      cues: [{ at: 0.02, play: (e) => lob(e, blob(e), [16, 26], hero.x, FLIGHT) }],
    },
    {
      id: "stroke",
      color: "red",
      reach: [0, 170],
      wind: 0.95,
      lasts: 0.4,
      rest: 1,
      cool: [2.6, 3.8],
      warns: [{ at: 0, play: (e) => floorBlast(e, hero.x, STROKE) }],
    },
  ],
});
