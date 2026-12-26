import { floorBlast, floorWave, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, FloorWave, ShotSpec } from "../../../types/foeMoves";
import { BONE_RAMP, GRAVE_LIGHT, PYRE_RAMP } from "../colors";
import { onLastBreath } from "./lastBreath";

const QUAKE: FloorWave = { speed: 165, reach: 125, tall: 14, half: 8, hit: 14, ramp: PYRE_RAMP };
const QUAKE_AHEAD = 28;
const SKULL: ShotSpec = {
  look: { style: "bone", ramp: BONE_RAMP, size: 7 },
  speed: 0,
  hit: 13,
  gravity: 420,
  bounces: 1,
};
const SKULL_FLIGHT = 0.75;
const COLLAPSE: FloorBlast = { half: 42, tall: 46, warn: 1, live: 0.16, hit: 20, ramp: PYRE_RAMP };

function quakeBothWays(e: Enemy): void {
  floorWave(e, QUAKE, e.face, QUAKE_AHEAD);
  floorWave(e, QUAKE, -e.face, QUAKE_AHEAD);
}

export const charnelgiant = paintedFoe({
  body: { half: 20, tall: 54 },
  role: "brute",
  light: GRAVE_LIGHT,
  gait: { style: "march", speed: 20, keep: 46 },
  attacks: [
    {
      id: "punch",
      color: "gold",
      reach: [0, 72],
      wind: 0.72,
      lasts: 0.45,
      rest: 0.95,
      cool: [1.4, 2.2],
      lean: -8,
      pushes: [{ from: 0, to: 0.12, vx: 90 }],
      strikes: [{ from: 0.03, to: 0.2, box: [6, -44, 56, -6], hit: 17 }],
    },
    {
      id: "hurl",
      color: "gold",
      reach: [84, 220],
      wind: 0.78,
      lasts: 0.45,
      rest: 0.8,
      cool: [1.8, 2.8],
      cues: [{ at: 0.03, play: (e) => lob(e, SKULL, [26, 40], hero.x, SKULL_FLIGHT) }],
    },
    {
      id: "slam",
      color: "red",
      reach: [0, 140],
      weight: 0.9,
      wind: 0.98,
      lasts: 0.6,
      rest: 1.4,
      cool: [2.4, 3.6],
      strikes: [{ from: 0.02, to: 0.2, box: [2, -36, 43, 0], hit: 21 }],
      cues: [{ at: 0.04, play: quakeBothWays }],
    },
  ],
  always: (e) => onLastBreath(e, (fallen) => floorBlast(fallen, fallen.x, COLLAPSE)),
});
