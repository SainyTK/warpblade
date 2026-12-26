import { GROUND } from "../../../../constants/stage";
import { floorWave, phaseOf } from "../../../../game/enemies/moveset";
import { shake } from "../../../../game/world";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import type { FoeAttack, FoeCue } from "../../../../types/foeMoves";
import { RAMPS, vfx } from "../../../../vfx";
import { RIFT } from "../../colors";
import { hurlSword, isAwake, warpToSword } from "../../knight";

const CHEST = 22;
const ARRIVES_AT = 0.16;
export const LANDS = 0.5;
const CRESCENT = { speed: 235, reach: 210, tall: 15, half: 8, hit: 15, ramp: RIFT } as const;
const RING = { speed: 170, reach: 86, tall: 13, half: 7, hit: 13, ramp: RIFT } as const;

export const never = (): boolean => false;
export const inPhase = (phase: 1 | 2 | 3) => (e: Enemy) => phaseOf(e) === phase;
const bright = (e: Enemy) => (isAwake(e) ? RAMPS.crystal : RAMPS.steel);

export const arc = (from: number, to: number, radius: number, up = CHEST): FoeCue => ({
  at: 0.01,
  play: (e) =>
    vfx({
      kind: "arc",
      x: e.x + e.face * 8,
      y: e.y - up,
      face: e.face,
      ramp: bright(e),
      radius: isAwake(e) ? radius + 6 : radius,
      from,
      to,
      width: isAwake(e) ? 13 : 8,
      squash: 0.75,
      life: 0.24,
    }),
});

export const thrustLine: FoeCue = {
  at: 0.01,
  play: (e) =>
    vfx({
      kind: "line",
      x: e.x + e.face * 10,
      y: e.y - CHEST,
      toX: e.x + e.face * 92,
      toY: e.y - CHEST,
      width: isAwake(e) ? 9 : 5,
      ramp: bright(e),
      life: 0.18,
    }),
};

function ring(e: Enemy): void {
  floorWave(e, RING, 1, 16);
  floorWave(e, RING, -1, 16);
}

type Link = Pick<FoeAttack, "id" | "wind" | "rest" | "then" | "when">;

export const level = (o: Link): FoeAttack => ({
  ...o,
  color: "gold",
  reach: [0, 60],
  lasts: 0.26,
  cool: [1.1, 1.8],
  lean: -8,
  pushes: [{ from: 0, to: 0.12, vx: 170 }],
  strikes: [{ from: 0, to: 0.16, box: [0, -36, 43, -4], hit: 14 }],
  cues: [arc(-120, 40, 34)],
});

export const rising = (o: Link): FoeAttack => ({
  ...o,
  color: "gold",
  reach: [0, 0],
  lasts: 0.28,
  cool: [1.1, 1.8],
  lean: 10,
  pushes: [{ from: 0, to: 0.12, vx: 140 }],
  strikes: [{ from: 0, to: 0.16, box: [-2, -62, 32, -2], hit: 14 }],
  cues: [arc(70, -120, 36, 26)],
});

export const point = (o: Link): FoeAttack => ({
  ...o,
  color: "gold",
  reach: [0, 0],
  lasts: 0.36,
  cool: [1.2, 2],
  lean: -22,
  tracks: true,
  pushes: [{ from: 0, to: 0.16, vx: 380 }],
  strikes: [{ from: 0, to: 0.2, box: [2, -32, 47, -12], hit: 16 }],
  cues: [thrustLine],
});

export const throwing = (o: Link & Pick<FoeAttack, "reach" | "weight">): FoeAttack => ({
  ...o,
  color: "gold",
  lift: 90,
  lasts: 0.4,
  cool: [1.6, 2.4],
  tracks: true,
  cues: [{ at: 0.01, play: hurlSword }],
});

export const arriving = (o: Link): FoeAttack => ({
  ...o,
  color: "red",
  reach: [0, 0],
  lasts: 0.34,
  cool: [1.6, 2.4],
  warns: [{ at: ARRIVES_AT, play: warpToSword }],
  strikes: [{ from: 0, to: 0.16, box: [-34, -52, 38, 0], hit: 18 }],
  cues: [arc(110, -140, 40, 24)],
});

export const crescent: FoeCue = {
  at: 0.02,
  play(e) {
    floorWave(e, CRESCENT, e.face, 26);
    vfx({
      kind: "book",
      book: "groundWave",
      x: e.x + e.face * 24,
      y: GROUND,
      face: e.face,
      ramp: bright(e),
      size: 60,
      life: 0.3,
    });
    shake(0.15, 2);
  },
};

export const plungeLands: FoeCue = {
  at: LANDS,
  play(e) {
    if (phaseOf(e) > 2) {
      ring(e);
    }
    vfx({ kind: "book", book: "groundWave", x: e.x, y: GROUND, ramp: bright(e), size: 78, life: 0.32 });
    vfx({ kind: "ring", x: e.x, y: GROUND - 3, ramp: bright(e), radius: 52, life: 0.3, bend: 0.6 });
    shake(0.3, 3.6);
    sfx.boom();
  },
};
