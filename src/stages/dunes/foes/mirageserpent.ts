import { fireBeam, floorPool, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { Beam, FloorPool, ShotSpec } from "../../../types/foeMoves";
import { NOON, VENOM_RAMP } from "../colors";
import { shadedByNoon } from "./noonWard";

const GLOB: ShotSpec = { look: { style: "orb", ramp: VENOM_RAMP, size: 4.5 }, speed: 0, hit: 10, gravity: 420 };
const POOL: FloorPool = { half: 17, seconds: 3.4, every: 0.9, hit: 5, ramp: VENOM_RAMP };
const FLIGHT = 0.7;
const GAZE_WARN = 0.85;
const GAZE: Beam = {
  from: [15, 11],
  length: 190,
  half: 2.5,
  warn: GAZE_WARN,
  live: 0.5,
  hit: 12,
  ramp: VENOM_RAMP,
  sweep: [0, 0],
};

const spitGlob = (e: Enemy): void => lob(e, { ...GLOB, ends: (x) => floorPool(e, x, POOL) }, [16, 34], hero.x, FLIGHT);

export const mirageserpent = paintedFoe({
  body: { half: 12, tall: 38 },
  role: "caster",
  light: NOON,
  gait: { style: "march", speed: 24, keep: 104, back: 56 },
  attacks: [
    {
      id: "spit",
      color: "gold",
      reach: [16, 200],
      wind: 0.62,
      lasts: 0.4,
      rest: 0.8,
      cool: [2.2, 3.2],
      cues: [{ at: 0.03, play: spitGlob }],
    },
    {
      id: "gaze",
      color: "red",
      reach: [0, 180],
      weight: 0.8,
      wind: GAZE_WARN,
      lasts: 0.6,
      rest: 1,
      cool: [2.8, 4],
      warns: [{ at: 0, play: (e) => fireBeam(e, GAZE) }],
    },
  ],
  more: { takes: shadedByNoon },
});
