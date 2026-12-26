import { GROUND } from "../../../constants/stage";
import { place } from "../../../engine/frame";
import { stageStrike } from "../../../game/devices";
import { fxRng, game, lights, particles } from "../../../game/state";
import { lowerField, raiseField, type TimeField } from "../../../game/timeFields";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { PK } from "../../../types/particle";
import { clamp } from "../../../utils/math";
import { RAMPS, vfx } from "../../../vfx";
import { GOLDEN, HIVE_LIGHT } from "../colors";
import { drawPuddle } from "../honey";

const POOL = { half: 82, seconds: 7.5, rise: 0.35, fade: 0.8 } as const;
const PACE = { minion: 0.38, mini: 0.7, boss: 0.75, shot: 0.55 } as const;
const BURST = { half: 40, tall: 54 } as const;
const BLOW = { power: 3.2, breaks: 2, push: 40, launch: -120 } as const;
const DROPS = 26;

function burst(x: number, y: number): void {
  stageStrike([x - BURST.half, GROUND - BURST.tall, x + BURST.half, GROUND], BLOW);
  for (let i = 0; i < DROPS; i++) {
    particles.spawn(PK.MOTE, x + fxRng.range(-8, 8), y, fxRng.range(-150, 150), -fxRng.range(20, 170), 0.7, {
      col: GOLDEN[3 + (i % 2)],
      size: 1.5,
    });
  }
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp: RAMPS.dawn, size: 66, life: 0.26 });
  vfx({ kind: "ring", x, y: GROUND - 2, ramp: RAMPS.dawn, radius: POOL.half, life: 0.45, bend: 1 });
  lights.add(x, y, 90, HIVE_LIGHT, 0.9, 0.5);
  shake(0.2, 2.6);
  sfx.shatter(0.7);
  sfx.boom();
}

export function spillGold(x: number, y: number): void {
  let t = 0;
  const reach = (): number => POOL.half * clamp(t / POOL.rise) * clamp((POOL.seconds - t) / POOL.fade);
  const field: TimeField = { at: () => ({ x, y: GROUND }), radius: reach, pace: PACE };
  burst(x, y);
  raiseField(field);
  game.fx.push({
    update(dt) {
      t += dt;
      if (t < POOL.seconds) {
        return true;
      }
      lowerField(field);
      return false;
    },
    draw() {},
    drawBack() {
      place();
      drawPuddle(x, POOL.half, reach() / POOL.half, t, GOLDEN);
    },
  });
}
