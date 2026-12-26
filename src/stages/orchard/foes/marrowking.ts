import { callFoes, floorWave, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave, ShotSpec } from "../../../types/foeMoves";
import { CROWN_RAMP, GRAVE_LIGHT, GRAVE_RAMP } from "../colors";

const JEWEL: ShotSpec = {
  look: { style: "star", ramp: CROWN_RAMP, size: 4.6 },
  speed: 0,
  hit: 14,
  gravity: 440,
  bounces: 2,
};
const CROWN = { spots: [-30, 26, 82], flight: 0.72, from: [30, 62] } as const;
const QUAKE: FloorWave = { speed: 180, reach: 170, tall: 14, half: 8, hit: 15, ramp: GRAVE_RAMP };
const QUAKE_AHEAD = 26;

function throwCrown(e: Enemy): void {
  for (const spot of CROWN.spots) {
    lob(e, JEWEL, CROWN.from, hero.x + e.face * spot, CROWN.flight);
  }
}

function quakeBothWays(e: Enemy): void {
  floorWave(e, QUAKE, e.face, QUAKE_AHEAD);
  floorWave(e, QUAKE, -e.face, QUAKE_AHEAD);
}

export const marrowking = paintedFoe({
  body: { half: 18, tall: 82 },
  role: "brute",
  light: GRAVE_LIGHT,
  gait: { style: "march", speed: 32, keep: 58 },
  attacks: [
    {
      id: "sweep",
      color: "gold",
      reach: [0, 100],
      wind: 0.66,
      lasts: 0.46,
      rest: 0.75,
      cool: [0.9, 1.6],
      lean: -10,
      pushes: [{ from: 0, to: 0.12, vx: 130 }],
      strikes: [{ from: 0.03, to: 0.2, box: [0, -32, 72, 0], hit: 18 }],
    },
    {
      id: "crown",
      color: "gold",
      reach: [70, 270],
      wind: 0.74,
      lasts: 0.5,
      rest: 0.8,
      cool: [1.3, 2],
      cues: [{ at: 0.03, play: throwCrown }],
    },
    {
      id: "slam",
      color: "red",
      reach: [0, 180],
      weight: 0.8,
      wind: 0.95,
      lasts: 0.6,
      rest: 1.1,
      cool: [1.4, 2.2],
      strikes: [{ from: 0.02, to: 0.18, box: [4, -50, 44, 0], hit: 21 }],
      cues: [{ at: 0.04, play: quakeBothWays }],
    },
    {
      id: "call",
      color: "gold",
      reach: [0, 62],
      weight: 0.6,
      phase: 2,
      wind: 0.8,
      lasts: 0.55,
      rest: 1,
      cool: [1.6, 2.4],
      strikes: [{ from: 0, to: 0.16, box: [-46, -40, 46, 0], hit: 15 }],
      cues: [{ at: 0.05, play: (e) => callFoes(e, { type: "bonereaper", count: 2, spread: 58, most: 2 }) }],
    },
  ],
});
