import { floorBlast, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, ShotSpec } from "../../../types/foeMoves";
import { IRON, LIGHTS, POWDER } from "../inks";

const BURST: FloorBlast = { half: 21, tall: 36, warn: 0.62, live: 0.18, hit: 12, ramp: POWDER };
const FLIGHT = 0.8;
const HAND = [10, 32] as const;

function throwBomb(e: Enemy): void {
  const bomb: ShotSpec = {
    look: { style: "orb", ramp: IRON, size: 4.5 },
    speed: 0,
    gravity: 460,
    hit: 4,
    ends: (x) => floorBlast(e, x, BURST),
  };
  lob(e, bomb, HAND, hero.x, FLIGHT);
}

export const tingrenadier = paintedFoe({
  body: { half: 10, tall: 36 },
  role: "guard",
  light: LIGHTS.tin,
  gait: { style: "march", speed: 27, keep: 34, back: 16 },
  guards: true,
  attacks: [
    {
      id: "sabre",
      color: "gold",
      reach: [0, 46],
      wind: 0.62,
      lasts: 0.36,
      rest: 0.8,
      cool: [1.3, 2.1],
      lean: -8,
      pushes: [{ from: 0, to: 0.12, vx: 150 }],
      strikes: [{ from: 0.03, to: 0.17, box: [0, -34, 25, 0], hit: 14 }],
    },
    {
      id: "bomb",
      color: "red",
      reach: [62, 150],
      weight: 0.6,
      wind: 0.7,
      lasts: 0.4,
      rest: 0.7,
      cool: [3.2, 4.6],
      cues: [{ at: 0.02, play: throwBomb }],
    },
  ],
  more: { material: "armour" },
});
