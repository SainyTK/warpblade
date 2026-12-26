import { GROUND } from "../../../constants/stage";
import { paintedFoe } from "../../../game/enemies/moveset";
import { fxRng, particles } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { FURNACE, LIGHTS } from "../inks";

const GRIND = { drop: 0.2, until: 0.92, sparksPerSecond: 90 } as const;

function grindSparks(e: Enemy, dt: number): void {
  if (e.state !== "swipe" || e.y < GROUND - 14 || !fxRng.chance(dt * GRIND.sparksPerSecond)) {
    return;
  }
  const back = -Math.sign(e.vx || e.face);
  particles.spawn(
    PK.SPARK,
    e.x,
    GROUND - 1,
    back * fxRng.range(40, 150),
    -fxRng.range(20, 110),
    fxRng.range(0.2, 0.4),
    {
      sparks: FURNACE,
    },
  );
}

export const gyrosaw = paintedFoe({
  body: { half: 11, tall: 22 },
  role: "flyer",
  light: LIGHTS.magenta,
  gait: { style: "float", speed: 88, height: 10, orbit: 72, bob: 5 },
  attacks: [
    {
      id: "dash",
      color: "gold",
      reach: [0, 100],
      lift: 100,
      wind: 0.52,
      lasts: 0.46,
      rest: 0.7,
      cool: [1.5, 2.4],
      lean: -36,
      pushes: [{ from: 0, to: 0.38, home: 260 }],
      strikes: [{ from: 0, to: 0.38, box: [-10, -8, 12, 8], hit: 13 }],
    },
    {
      id: "grind",
      color: "red",
      reach: [30, 150],
      lift: 100,
      wind: 0.8,
      lasts: GRIND.until + 0.1,
      rest: 0.8,
      cool: [2, 3],
      pushes: [
        { from: 0, to: GRIND.drop, vy: 360 },
        { from: GRIND.drop, to: GRIND.until, vx: 230, vy: 80 },
      ],
      strikes: [{ from: 0.08, to: GRIND.until, box: [-11, -10, 11, 10], hit: 15 }],
    },
  ],
  always: grindSparks,
  more: { material: "armour" },
});
