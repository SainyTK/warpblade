import { fireBeam, paintedFoe, shootFan } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { Beam, ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { SILVER } from "../colors";
import { bounceLight, LAKE_RAY } from "./effects/bounceLight";
import { WHIRL, whirlBlades } from "./effects/whirl";

const SHARD: ShotSpec = { look: { style: "needle", ramp: SILVER, size: 4.6 }, speed: 165, hit: 10, life: 2 };
const RAY_WIND = 0.95;
const RAY: Beam = {
  from: [LAKE_RAY.lands, LAKE_RAY.up],
  length: 260,
  half: 4,
  warn: RAY_WIND,
  live: 0.4,
  hit: 15,
  ramp: SILVER,
  sweep: [0, 0],
};

function lakeRay(e: Enemy): void {
  bounceLight(e, RAY);
  fireBeam(e, RAY);
}

export const mirrorqueen = paintedFoe({
  body: { half: 14, tall: 70 },
  role: "brute",
  light: hex("#c0e4ff"),
  gait: { style: "march", speed: 32, keep: 54, back: 26 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 84],
      wind: 0.68,
      lasts: 0.42,
      rest: 0.8,
      cool: [1.4, 2.2],
      lean: -6,
      pushes: [{ from: 0, to: 0.14, vx: 190 }],
      strikes: [{ from: 0.03, to: 0.19, box: [6, -50, 54, -12], hit: 14 }],
    },
    {
      id: "volley",
      color: "gold",
      reach: [50, 210],
      lift: 80,
      wind: 0.72,
      lasts: 0.62,
      rest: 0.8,
      cool: [1.5, 2.4],
      cues: [
        { at: 0.03, play: (e) => shootFan(e, SHARD, [28, 44], 3, 0.5) },
        { at: 0.3, play: (e) => shootFan(e, SHARD, [28, 44], 2, 0.26) },
      ],
    },
    {
      id: "whirl",
      color: "red",
      reach: [0, 66],
      lift: 60,
      phase: 2,
      weight: 0.8,
      wind: 0.85,
      lasts: WHIRL.seconds,
      rest: 1.1,
      cool: [3.6, 5],
      strikes: [{ from: 0.04, to: 0.5, box: [-WHIRL.reach, -44, WHIRL.reach, 0], hit: 12 }],
      cues: [{ at: 0, play: whirlBlades }],
    },
    {
      id: "ray",
      color: "red",
      reach: [60, 240],
      phase: 2,
      wind: RAY_WIND,
      lasts: 0.5,
      rest: 0.9,
      cool: [2, 3],
      warns: [{ at: 0, play: lakeRay }],
    },
  ],
  more: { material: "armour" },
});
