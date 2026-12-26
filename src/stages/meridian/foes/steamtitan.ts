import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import { shake } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave, FoeCue } from "../../../types/foeMoves";
import { LIGHTS, STEAM } from "../inks";
import { steamPuff } from "./steam";

const STACKS = { back: 10, up: 58 } as const;
const JET: FloorWave = { speed: 160, reach: 92, tall: 16, half: 7, hit: 12, ramp: STEAM };
const RUN = { seconds: 0.68, speed: 240, puffs: 6 } as const;

const chuff = (e: Enemy): void => steamPuff(e.x - e.face * STACKS.back, e.y - STACKS.up, -e.face * 40);

const chuffs: readonly FoeCue[] = Array.from({ length: RUN.puffs }, (_, i) => ({
  at: (i * RUN.seconds) / RUN.puffs,
  play: chuff,
}));

export const steamtitan = paintedFoe({
  body: { half: 21, tall: 54 },
  role: "brute",
  light: LIGHTS.lamp,
  gait: { style: "march", speed: 30, keep: 44 },
  attacks: [
    {
      id: "smash",
      color: "gold",
      reach: [0, 60],
      wind: 0.78,
      lasts: 0.44,
      rest: 0.9,
      cool: [1.4, 2.3],
      lean: -6,
      pushes: [{ from: 0, to: 0.1, vx: 170 }],
      strikes: [{ from: 0.03, to: 0.18, box: [0, -48, 36, 0], hit: 18 }],
      cues: [
        {
          at: 0.06,
          play(e) {
            shake(0.16, 2);
            floorWave(e, JET, e.face, 34);
          },
        },
      ],
    },
    {
      id: "charge",
      color: "red",
      reach: [64, 180],
      weight: 0.7,
      wind: 0.95,
      lasts: RUN.seconds + 0.12,
      rest: 1.1,
      cool: [2.4, 3.4],
      lean: -14,
      pushes: [{ from: 0, to: RUN.seconds, vx: RUN.speed }],
      strikes: [{ from: 0, to: RUN.seconds, box: [-14, -50, 30, 0], hit: 20 }],
      warns: [
        { at: 0.2, play: chuff },
        { at: 0.55, play: chuff },
      ],
      cues: chuffs,
    },
  ],
  more: { material: "armour" },
});
