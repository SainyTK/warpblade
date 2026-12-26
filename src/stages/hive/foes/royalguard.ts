import { GROUND } from "../../../constants/stage";
import { floorWave, paintedFoe, phaseOf } from "../../../game/enemies/moveset";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { FoeCue } from "../../../types/foeMoves";
import { RAMPS, vfx } from "../../../vfx";
import { GOLDEN, STING_LIGHT } from "../colors";

const LANDS = 0.5;
const SHOCK = { speed: 165, reach: 92, tall: 13, half: 7, hit: 12, ramp: GOLDEN } as const;

function landing(e: Enemy): void {
  if (phaseOf(e) > 1) {
    floorWave(e, SHOCK, 1, 26);
    floorWave(e, SHOCK, -1, 26);
  }
  vfx({ kind: "book", book: "groundWave", x: e.x + e.face * 18, y: GROUND, ramp: RAMPS.amber, size: 62, life: 0.3 });
  shake(0.25, 3);
  sfx.boom();
}

const swing: FoeCue = {
  at: 0.02,
  play: (e) =>
    vfx({
      kind: "arc",
      x: e.x + e.face * 12,
      y: e.y - 26,
      face: e.face,
      ramp: RAMPS.amber,
      radius: 46,
      from: -120,
      to: 40,
      width: 12,
      squash: 0.7,
      life: 0.24,
    }),
};

export const royalguard = paintedFoe({
  body: { half: 13, tall: 52 },
  role: "brute",
  light: STING_LIGHT,
  gait: { style: "march", speed: 34, keep: 46, back: 20 },
  attacks: [
    {
      id: "sweep",
      color: "gold",
      reach: [0, 62],
      wind: 0.6,
      lasts: 0.36,
      rest: 0.7,
      cool: [1.2, 2],
      lean: -10,
      pushes: [{ from: 0, to: 0.12, vx: 130 }],
      strikes: [{ from: 0.02, to: 0.18, box: [0, -44, 50, 0], hit: 16 }],
      cues: [swing],
    },
    {
      id: "lunge",
      color: "gold",
      reach: [56, 140],
      wind: 0.56,
      lasts: 0.42,
      rest: 0.85,
      cool: [1.4, 2.2],
      lean: -18,
      tracks: true,
      pushes: [{ from: 0, to: 0.2, vx: 330 }],
      strikes: [{ from: 0, to: 0.24, box: [6, -38, 57, -14], hit: 17 }],
    },
    {
      id: "drop",
      color: "red",
      reach: [46, 200],
      weight: 0.8,
      wind: 0.72,
      lasts: 0.8,
      rest: 1,
      cool: [2, 3],
      leap: { height: 74, until: LANDS },
      strikes: [{ from: LANDS - 0.08, to: LANDS + 0.1, box: [-20, -46, 42, 0], hit: 20 }],
      cues: [{ at: LANDS, play: landing }],
    },
  ],
  more: { material: "armour" },
});
