import { GROUND } from "../../../constants/stage";
import { place } from "../../../engine/frame";
import { clampStageX } from "../../../game/adventure";
import { eachStanding } from "../../../game/coopHooks";
import { fxRng, game, hero, particles } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Effect } from "../../../types/effect";
import { PK } from "../../../types/particle";
import { clamp } from "../../../utils/math";
import { TAR } from "../colors";
import { drawPuddle } from "./drawPuddle";

const RISE = 0.3;
const FADE = 0.7;
const DRAG = 26;
const MOST = 5;
const DROPS = 7;

const lying = new Set<Effect>();

export const forgetTar = (): void => lying.clear();

function slowSteps(x: number, half: number, dt: number): void {
  eachStanding(() => {
    if (hero.ground && hero.y >= GROUND && !hero.run && Math.abs(hero.x - x) < half) {
      hero.vx -= hero.vx * Math.min(1, DRAG * dt);
    }
  });
}

export function splash(x: number, y: number, ramp = TAR): void {
  for (let i = 0; i < DROPS; i++) {
    particles.spawn(PK.MOTE, x, y, fxRng.range(-80, 80), -fxRng.range(40, 130), fxRng.range(0.25, 0.5), {
      col: ramp[3],
      size: 1.2,
    });
  }
  sfx.land();
}

export function spillTar(at: number, half: number, seconds: number): void {
  if (lying.size >= MOST) {
    return;
  }
  const x = clampStageX(at, half * 0.5);
  let t = 0;
  const pool: Effect = {
    update(dt) {
      t += dt;
      slowSteps(x, half * 0.9, dt);
      if (t < seconds) {
        return true;
      }
      lying.delete(pool);
      return false;
    },
    draw() {},
    drawBack() {
      place();
      drawPuddle(x, half, clamp(t / RISE) * clamp((seconds - t) / FADE), t, TAR);
    },
  };
  lying.add(pool);
  splash(x, GROUND - 3);
  game.fx.push(pool);
}
