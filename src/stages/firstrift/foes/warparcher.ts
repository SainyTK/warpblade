import { GROUND } from "../../../constants/stage";
import { floorBlast, paintedFoe, shoot } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FoeCue, ShotSpec } from "../../../types/foeMoves";
import { RAMPS } from "../../../vfx";
import { EMBER_LIGHT, SHADE } from "../colors";
import { warpFoe } from "../warp";

const ARROW: ShotSpec = { look: { style: "needle", ramp: SHADE, size: 4 }, speed: 265, hit: 7, life: 1.6 };
const NOCK = [24, 29] as const;
const RAIN = { half: 11, tall: 44, warn: 0.42, live: 0.14, hit: 8, ramp: SHADE } as const;
const FALLS = [-36, 0, 36] as const;
const FALL_BEAT = 0.16;
const AWAY = 128;
const CHEST = 18;

function rain(e: Enemy): void {
  FALLS.forEach((gap, i) => {
    floorBlast(e, hero.x + e.face * gap, { ...RAIN, delay: i * FALL_BEAT });
  });
}

const slipAway: FoeCue = {
  at: 0.1,
  play(e) {
    const side = Math.sign(hero.x - e.x) || e.face;
    warpFoe(e, hero.x + side * AWAY, GROUND, CHEST, RAMPS.violet);
  },
};

export const warparcher = paintedFoe({
  body: { half: 8, tall: 37 },
  role: "caster",
  light: EMBER_LIGHT,
  gait: { style: "march", speed: 40, keep: 156, back: 84 },
  attacks: [
    {
      id: "arrow",
      color: "gold",
      reach: [54, 240],
      lift: 90,
      wind: 0.72,
      lasts: 0.3,
      rest: 0.6,
      cool: [2.5, 3.7],
      tracks: true,
      cues: [{ at: 0.01, play: (e) => shoot(e, ARROW, NOCK) }],
    },
    {
      id: "rain",
      color: "red",
      reach: [80, 240],
      lift: 90,
      weight: 0.6,
      wind: 0.8,
      lasts: 1,
      rest: 0.8,
      cool: [3.1, 4.2],
      cues: [{ at: 0.01, play: rain }],
    },
    {
      id: "slip",
      color: "gold",
      reach: [0, 54],
      lift: 60,
      weight: 3,
      wind: 0.78,
      lasts: 0.3,
      rest: 0.9,
      cool: [3.8, 5.2],
      warns: [slipAway],
      cues: [{ at: 0.01, play: (e) => shoot(e, ARROW, NOCK) }],
    },
  ],
});
