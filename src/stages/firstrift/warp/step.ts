import { clampStageX } from "../../../game/adventure";
import { fxRng, hero, particles } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import type { VfxRamp } from "../../../types/stageView";
import { vfx } from "../../../vfx";

const SHARDS = 12;
const EDGE = 14;

export function warpBurst(x: number, y: number, ramp: VfxRamp): void {
  for (let i = 0; i < SHARDS; i++) {
    particles.spawn(
      PK.SHARD,
      x + fxRng.range(-7, 7),
      y + fxRng.range(-16, 14),
      fxRng.range(-70, 70),
      -fxRng.range(0, 90),
      0.45,
      {
        col: ramp[1 + (i % 3)],
        size: 1.4,
      },
    );
  }
  vfx({ kind: "ring", x, y, ramp, radius: 24, life: 0.24, bend: 0.6 });
}

export function warpFoe(e: Enemy, toX: number, toY: number, chest: number, ramp: VfxRamp): void {
  const from = [e.x, e.y] as const;
  const x = clampStageX(toX, EDGE);
  warpBurst(from[0], from[1] - chest, ramp);
  Object.assign(e, { x, y: toY, vx: 0, vy: 0, face: Math.sign(hero.x - x) || e.face, turn: 0 });
  vfx({ kind: "line", x: from[0], y: from[1] - chest, toX: x, toY: toY - chest, width: 6, ramp, life: 0.22 });
  warpBurst(x, toY - chest, ramp);
  sfx.warp();
}
