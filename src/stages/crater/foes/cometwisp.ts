import { paintedFoe } from "../../../game/enemies/moveset";
import { fxRng, particles } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { hex } from "../../../utils/color";
import { COMET } from "../colors";

const TAIL_RATE = 60;

function trail(e: Enemy, dt: number): void {
  if (e.state === "swipe" && fxRng.chance(dt * TAIL_RATE)) {
    particles.spawn(PK.EMBER, e.x - e.face * 8, e.y + fxRng.range(-4, 4), -e.vx * 0.15, fxRng.range(-12, 12), 0.5, {
      sparks: [COMET[4], COMET[3], COMET[2]],
    });
  }
}

export const cometwisp = paintedFoe({
  body: { half: 9, tall: 16 },
  role: "flyer",
  light: hex("#7fd8ff"),
  gait: { style: "float", speed: 92, height: 4, orbit: 72, bob: 9 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [34, 110],
      lift: 60,
      wind: 0.58,
      lasts: 0.55,
      rest: 1.1,
      cool: [1.7, 2.6],
      lean: -30,
      pushes: [{ from: 0, to: 0.5, home: 270 }],
      strikes: [{ from: 0, to: 0.5, box: [-8, -7, 12, 7], hit: 12 }],
    },
  ],
  always: trail,
});
