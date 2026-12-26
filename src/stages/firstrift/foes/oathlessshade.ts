import { GROUND } from "../../../constants/stage";
import { floorBlast, floorWave, paintedFoe, phaseOf } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { FoeCue } from "../../../types/foeMoves";
import type { Box } from "../../../types/world";
import { RAMPS, vfx } from "../../../vfx";
import { SHADE, SHADE_LIGHT } from "../colors";
import { leaveEcho, warpFoe } from "../warp";

const CHEST = 22;
const SLASH: Box = [0, -40, 41, -2];
const LANCE: Box = [0, -32, 45, -10];
const ECHO = { after: 0.62, hit: 8, tint: SHADE[2], ramp: RAMPS.violet } as const;
const COMES_UP_AT = 0.36;
const LANDS = 0.5;
const SHOCK = { speed: 165, reach: 80, tall: 13, half: 6, hit: 10, ramp: SHADE } as const;
const PILLAR = { half: 13, tall: 50, warn: 0.5, live: 0.16, hit: 11, ramp: SHADE } as const;
const PILLAR_GAP = 40;

const echoOf = (box: Box): FoeCue => ({ at: 0.06, play: (e) => leaveEcho(e, { ...ECHO, box }) });

const slashArc: FoeCue = {
  at: 0.01,
  play: (e) =>
    vfx({
      kind: "arc",
      x: e.x + e.face * 8,
      y: e.y - CHEST,
      face: e.face,
      ramp: RAMPS.violet,
      radius: 38,
      from: -120,
      to: 40,
      width: 10,
      squash: 0.7,
      life: 0.24,
    }),
};

const comeUp = (e: Enemy): void => warpFoe(e, hero.x, GROUND, CHEST, RAMPS.violet);

const risingArc: FoeCue = {
  at: 0.01,
  play(e) {
    vfx({
      kind: "book",
      book: "uppercut",
      x: e.x,
      y: e.y - CHEST,
      face: e.face,
      ramp: RAMPS.violet,
      size: 86,
      life: 0.3,
    });
    if (phaseOf(e) > 1) {
      for (const side of [-1, 1]) {
        floorBlast(e, e.x + side * PILLAR_GAP, PILLAR);
      }
    }
  },
};

const plunge: FoeCue = {
  at: LANDS,
  play(e) {
    floorWave(e, SHOCK, 1, 14);
    floorWave(e, SHOCK, -1, 14);
    shake(0.25, 3);
    sfx.boom();
  },
};

export const oathlessshade = paintedFoe({
  body: { half: 9, tall: 44 },
  role: "brute",
  light: SHADE_LIGHT,
  gait: { style: "march", speed: 52, keep: 52, back: 28 },
  attacks: [
    {
      id: "slash",
      color: "gold",
      reach: [0, 60],
      wind: 0.56,
      lasts: 0.34,
      rest: 0.75,
      cool: [1.5, 2.4],
      lean: -10,
      pushes: [{ from: 0, to: 0.12, vx: 160 }],
      strikes: [{ from: 0, to: 0.16, box: SLASH, hit: 11 }],
      cues: [slashArc, echoOf(SLASH)],
    },
    {
      id: "lance",
      color: "gold",
      reach: [60, 150],
      wind: 0.56,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.6, 2.5],
      lean: -20,
      tracks: true,
      pushes: [{ from: 0, to: 0.18, vx: 380 }],
      strikes: [{ from: 0, to: 0.2, box: LANCE, hit: 13 }],
      cues: [{ at: 0.2, play: (e) => leaveEcho(e, { ...ECHO, box: LANCE }) }],
    },
    {
      id: "under",
      color: "red",
      reach: [40, 240],
      lift: 90,
      wind: 0.88,
      lasts: 0.46,
      rest: 0.9,
      cool: [1.8, 2.8],
      warns: [{ at: COMES_UP_AT, play: comeUp }],
      strikes: [{ from: 0, to: 0.18, box: [-20, -62, 20, 0], hit: 13 }],
      cues: [risingArc],
    },
    {
      id: "drop",
      color: "red",
      phase: 2,
      reach: [40, 220],
      weight: 0.8,
      wind: 0.64,
      lasts: 0.84,
      rest: 1,
      cool: [1.8, 2.8],
      leap: { height: 80, until: LANDS },
      strikes: [{ from: LANDS - 0.1, to: LANDS + 0.12, box: [-20, -50, 20, 0], hit: 13 }],
      cues: [plunge],
    },
  ],
});
