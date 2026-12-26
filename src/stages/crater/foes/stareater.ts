import { floorWave, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave, ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { STAR } from "../colors";
import { choking } from "./effects/inhale";

const SPIT: ShotSpec = { look: { style: "star", ramp: STAR, size: 5 }, speed: 0, gravity: 300, hit: 8 };
const RIPPLE: FloorWave = { speed: 170, reach: 110, tall: 12, half: 7, hit: 8, ramp: STAR };
const SPREAD = 40;
const HANG = 1.05;

const spit =
  (offset: number) =>
  (e: Enemy): void =>
    lob(e, SPIT, [34, 70], hero.x + offset, HANG);

function ripple(e: Enemy): void {
  floorWave(e, RIPPLE, 1, 30);
  floorWave(e, RIPPLE, -1, 30);
}

export const stareater = paintedFoe({
  body: { half: 26, tall: 66 },
  role: "brute",
  light: hex("#ffc860"),
  gait: { style: "march", speed: 34, keep: 44, back: 26 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 78],
      wind: 0.82,
      lasts: 0.42,
      rest: 0.8,
      cool: [1.4, 2.2],
      lean: -6,
      pushes: [{ from: 0, to: 0.14, vx: 120 }],
      strikes: [{ from: 0.04, to: 0.2, box: [6, -46, 58, 0], hit: 11 }],
    },
    {
      id: "volley",
      color: "gold",
      reach: [50, 200],
      wind: 0.74,
      lasts: 0.6,
      rest: 0.8,
      cool: [2.2, 3.2],
      cues: [
        { at: 0.02, play: spit(0) },
        { at: 0.18, play: spit(SPREAD) },
        { at: 0.34, play: spit(-SPREAD) },
      ],
    },
    {
      id: "belly",
      color: "red",
      reach: [70, 180],
      phase: 2,
      wind: 0.8,
      lasts: 0.95,
      rest: 1.1,
      cool: [2.8, 4],
      leap: { height: 60, until: 0.62 },
      strikes: [{ from: 0.56, to: 0.72, box: [-34, -26, 34, 0], hit: 14 }],
      cues: [{ at: 0.62, play: ripple }],
    },
  ],
  more: { artVariant: (e) => (choking(e) ? "choked" : null) },
});
