import { floorBlast, floorPool, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero, rng } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, FloorPool, ShotSpec } from "../../../types/foeMoves";
import { MOLTEN_RAMP, NOON, SAND_RAMP } from "../colors";
import { drawBreath } from "./sandBreath";

const GLOB: ShotSpec = { look: { style: "orb", ramp: MOLTEN_RAMP, size: 5 }, speed: 0, hit: 13, gravity: 430 };
const MELT: FloorPool = { half: 17, seconds: 3.6, every: 0.8, hit: 8, ramp: MOLTEN_RAMP };
const SPEW = { spots: [-46, 0, 46], scatter: 8, flight: 0.78, beat: 0.09, mouth: [62, 50] } as const;
const DIVE_SECONDS = 0.78;
const ERUPTION: FloorBlast = { half: 25, tall: 64, warn: DIVE_SECONDS, live: 0.16, hit: 20, ramp: SAND_RAMP };
const BREATH_SECONDS = 0.8;

const spewAt =
  (spot: number) =>
  (e: Enemy): void => {
    const x = hero.x + spot + rng.range(-SPEW.scatter, SPEW.scatter);
    lob(e, { ...GLOB, ends: (landed) => floorPool(e, landed, MELT) }, SPEW.mouth, x, SPEW.flight);
  };

export const dunetyrant = paintedFoe({
  body: { half: 22, tall: 78 },
  role: "brute",
  light: NOON,
  gait: { style: "march", speed: 20, keep: 62 },
  attacks: [
    {
      id: "bite",
      color: "gold",
      reach: [0, 100],
      wind: 0.68,
      lasts: 0.46,
      rest: 0.8,
      cool: [0.9, 1.6],
      strikes: [{ from: 0.02, to: 0.2, box: [0, -36, 72, 0], hit: 18 }],
    },
    {
      id: "spew",
      color: "gold",
      reach: [60, 280],
      weight: 0.8,
      wind: 0.72,
      lasts: 0.55,
      rest: 0.8,
      cool: [1.2, 2],
      cues: SPEW.spots.map((spot, i) => ({ at: 0.03 + i * SPEW.beat, play: spewAt(spot) })),
    },
    {
      id: "surface",
      color: "red",
      reach: [84, 330],
      wind: 0.6,
      lasts: 1.2,
      rest: 1,
      cool: [1.4, 2.2],
      leap: { height: 0, until: DIVE_SECONDS - 0.04 },
      cues: [{ at: 0, play: (e) => floorBlast(e, hero.x, ERUPTION) }],
    },
    {
      id: "gulp",
      color: "red",
      reach: [24, 170],
      weight: 0.8,
      phase: 2,
      wind: 0.75,
      lasts: 1.2,
      rest: 1.1,
      cool: [1.6, 2.4],
      cues: [{ at: 0, play: (e) => drawBreath(e, BREATH_SECONDS) }],
      strikes: [{ from: BREATH_SECONDS, to: BREATH_SECONDS + 0.18, box: [0, -40, 72, 0], hit: 22 }],
    },
  ],
  more: { material: "armour" },
});
