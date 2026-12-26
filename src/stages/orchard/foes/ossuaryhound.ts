import { callFoes, floorWave, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave, ShotSpec } from "../../../types/foeMoves";
import { BONE_RAMP, GRAVE_LIGHT, SOUL_RAMP } from "../colors";

const RIB: ShotSpec = { look: { style: "bone", ramp: BONE_RAMP, size: 4.5 }, speed: 0, hit: 11, gravity: 420 };
const RIBS = [-40, 0, 40] as const;
const RIB_FLIGHT = 0.7;
const HOWL: FloorWave = { speed: 170, reach: 150, tall: 14, half: 8, hit: 14, ramp: SOUL_RAMP };
const HOWL_AHEAD = 24;

function howlBothWays(e: Enemy): void {
  floorWave(e, HOWL, e.face, HOWL_AHEAD);
  floorWave(e, HOWL, -e.face, HOWL_AHEAD);
  callFoes(e, { type: "rattlepup", count: 2, spread: 54, most: 3 });
}

function shakeRibs(e: Enemy): void {
  for (const rib of RIBS) {
    lob(e, RIB, [6, 48], hero.x + rib, RIB_FLIGHT);
  }
}

export const ossuaryhound = paintedFoe({
  body: { half: 24, tall: 44 },
  role: "brute",
  light: GRAVE_LIGHT,
  gait: { style: "march", speed: 44, keep: 54 },
  attacks: [
    {
      id: "snap",
      color: "gold",
      reach: [0, 88],
      wind: 0.6,
      lasts: 0.42,
      rest: 0.7,
      cool: [1, 1.7],
      lean: -16,
      pushes: [{ from: 0, to: 0.12, vx: 140 }],
      strikes: [{ from: 0.02, to: 0.18, box: [8, -38, 56, -2], hit: 16 }],
    },
    {
      id: "ribs",
      color: "gold",
      reach: [70, 230],
      weight: 0.7,
      wind: 0.66,
      lasts: 0.4,
      rest: 0.7,
      cool: [1.3, 2],
      cues: [{ at: 0.03, play: shakeRibs }],
    },
    {
      id: "rush",
      color: "red",
      reach: [80, 260],
      wind: 0.8,
      lasts: 0.75,
      rest: 0.9,
      cool: [1.4, 2.2],
      lean: -18,
      pushes: [{ from: 0, to: 0.62, vx: 310 }],
      strikes: [{ from: 0, to: 0.62, box: [-12, -36, 38, 0], hit: 18 }],
    },
    {
      id: "howl",
      color: "red",
      reach: [0, 150],
      weight: 0.7,
      phase: 2,
      wind: 0.9,
      lasts: 0.6,
      rest: 1,
      cool: [1.6, 2.4],
      cues: [{ at: 0.03, play: howlBothWays }],
    },
  ],
});
