import { GROUND } from "../../../constants/stage";
import { disc, glow, place } from "../../../engine/frame";
import { fxRng, game, particles } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { grain } from "../../../utils/grain";
import { clamp } from "../../../utils/math";
import { STEAM } from "../inks";

const CLOUD = { seconds: 0.62, puffs: 26, tall: 38, grow: 0.12 } as const;
const PUFF = { count: 3, life: 0.6 } as const;

export function steamPuff(x: number, y: number, vx: number): void {
  for (let i = 0; i < PUFF.count; i++) {
    particles.spawn(PK.SMOKE, x + fxRng.range(-3, 3), y, vx + fxRng.range(-12, 12), -fxRng.range(14, 34), PUFF.life, {
      col: STEAM[2],
      size: fxRng.range(2, 4),
    });
  }
}

export function steamCloud(e: Enemy, reach: number): void {
  const { x } = e;
  let t = 0;
  sfx.surge();
  game.fx.push({
    update(dt) {
      t += dt;
      return t < CLOUD.seconds;
    },
    draw() {
      place();
      const out = Math.min(1, t / CLOUD.grow);
      const k = clamp((CLOUD.seconds - t) / (CLOUD.seconds - CLOUD.grow));
      for (let i = 0; i < CLOUD.puffs; i++) {
        const u = (i / (CLOUD.puffs - 1)) * 2 - 1;
        const lift = grain(i, 5) * CLOUD.tall * (0.5 + t);
        const size = (4 + grain(i, 9) * 4.5) * (0.6 + out * 0.6);
        const cx = x + (u + (grain(i, 3) - 0.5) * 0.2) * reach * out;
        const cy = GROUND - 4 - lift;
        disc(cx, cy, size, STEAM[1], 0.5 * k);
        disc(cx - 0.8, cy - 1, size * 0.82, STEAM[2], 0.7 * k);
        disc(cx - 1.6, cy - 2, size * 0.5, STEAM[4], 0.75 * k);
      }
      glow(x, GROUND - 14, reach * 1.2, STEAM[3], 0.35 * k);
    },
  });
}
