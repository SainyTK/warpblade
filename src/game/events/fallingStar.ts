import { FALLING_STAR as S } from "../../constants/riftEvents";
import { GROUND } from "../../constants/stage";
import { disc, ellipseRing, glow, hairline, place, polygon, sparkle } from "../../engine/frame";
import { sfx } from "../../services/audio";
import type { Effect } from "../../types/effect";
import type { RiftEvent, RiftEventStage } from "../../types/riftEvent";
import { WHITE } from "../../utils/color";
import { clamp } from "../../utils/math";
import { RAMPS, vfx } from "../../vfx";
import { addDevice, stageStrike } from "../devices";
import { game } from "../state";
import { dust, shake } from "../world";
import { eventWon, fillMeters } from "./won";

const STAR = [0x2a2060, 0x6a5ad0, 0xb4a8ff, 0xf2eeff] as const;
const START = { ahead: 120, height: 190 } as const;
const HOT = 0.35;

function drawFall(x: number, k: number): void {
  const px = x - START.ahead * (1 - k);
  const py = GROUND - 10 - START.height * (1 - k);
  hairline(px - 40, py - 62, px, py, STAR[2], (u) => u);
  hairline(px - 38, py - 64, px, py, STAR[3], (u) => u * u);
  disc(px, py, 4, STAR[2], 1);
  disc(px, py, 2, WHITE, 1);
  glow(px, py, 26, STAR[2], 0.7);
}

const SHARDS = [
  { at: -7, lean: -7, tall: 15, half: 3.6 },
  { at: 7, lean: 8, tall: 13, half: 3.4 },
  { at: -2, lean: -2, tall: 25, half: 4.6 },
  { at: 4, lean: 5, tall: 19, half: 3.8 },
] as const;

function drawShard(x: number, { at, lean, tall, half }: (typeof SHARDS)[number], cracked: boolean): void {
  const foot = x + at;
  const tip = x + at + lean;
  const top = GROUND - tall;
  const shoulder = top + tall * 0.28;
  const away = lean * 0.72;
  polygon(
    [
      [foot - half - 0.8, GROUND + 1],
      [foot + away - half - 0.8, shoulder],
      [tip, top - 1],
      [foot + away + half + 0.8, shoulder],
      [foot + half + 0.8, GROUND + 1],
    ],
    STAR[0],
  );
  polygon(
    [
      [foot - half, GROUND],
      [foot + away - half, shoulder],
      [tip, top],
      [foot + away + half, shoulder],
      [foot + half, GROUND],
    ],
    STAR[1],
  );
  polygon(
    [
      [foot - half, GROUND],
      [foot + away - half, shoulder],
      [tip, top],
      [foot + away * 0.9, shoulder + 2],
      [foot, GROUND],
    ],
    STAR[2],
  );
  hairline(foot + away * 0.9, shoulder + 2, tip, top, STAR[3]);
  if (cracked) {
    hairline(foot - half, GROUND - tall * 0.3, foot + away + half, GROUND - tall * 0.55, WHITE);
  }
}

function drawStone(x: number, t: number, blows: number): void {
  SHARDS.forEach((shard, i) => drawShard(x, shard, i < blows + 1 && blows > 0));
  const beat = 0.5 + 0.5 * Math.sin(t * 6);
  sparkle(x - 4, GROUND - 26, 3 + beat * 2, WHITE, STAR[2], 0.8);
  glow(x, GROUND - 12, 26 + beat * 5, STAR[2], 0.55);
}

function createStar(x: number): Effect {
  let t = 0;
  let blows = 0;
  let over = false;
  const down = (): boolean => t >= S.warn && !over;
  addDevice({
    box: () => [x - S.half, GROUND - S.tall, x + S.half, GROUND],
    ready: down,
    struck() {
      blows++;
      sfx.shatter(1 + blows * 0.15);
      vfx({ kind: "book", book: "shards", x, y: GROUND - 14, ramp: RAMPS.violet, size: 40, life: 0.24 });
      if (blows < S.blows) {
        return;
      }
      over = true;
      fillMeters();
      stageStrike([x - S.reach, GROUND - S.reach, x + S.reach, GROUND], S.strike, x);
      vfx({ kind: "ring", x, y: GROUND - 14, ramp: RAMPS.violet, radius: S.reach, life: 0.4, bend: 1 });
      shake(0.3, 3);
      sfx.boom();
      eventWon("Energy and Burst are full");
    },
  });
  return {
    update(dt) {
      const before = t;
      t += dt;
      if (before < S.warn && t >= S.warn) {
        stageStrike([x - S.reach / 2, GROUND - 60, x + S.reach / 2, GROUND], S.strike, x);
        dust(x - 6, GROUND, 6, -1);
        dust(x + 6, GROUND, 6, 1);
        shake(0.35, 3.5);
        game.flash = Math.max(game.flash, 0.08);
        sfx.boom();
      }
      return !over && t < S.warn + S.stays;
    },
    drawBack() {
      if (t >= S.warn) {
        return;
      }
      place();
      const k = t / S.warn;
      const wide = 26 - 14 * k;
      ellipseRing(x, GROUND, wide, wide * 0.24, STAR[2], 0.4 + 0.6 * k);
      glow(x, GROUND, 20, STAR[2], 0.4 * k);
    },
    draw() {
      place();
      if (t < S.warn) {
        drawFall(x, clamp((t - S.warn * (1 - HOT)) / (S.warn * HOT)) || 0);
        return;
      }
      drawStone(x, t, blows);
    },
  };
}

export const fallingStar: RiftEvent = {
  id: "fallingstar",
  name: "A star falls. Break it",
  begin(stage: RiftEventStage) {
    const side = stage.chance(0.5) ? 1 : -1;
    return createStar(Math.round(stage.crystalX + side * stage.range(S.near, S.far)));
  },
};
