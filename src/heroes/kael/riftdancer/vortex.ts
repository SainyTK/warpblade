import { addObject, formRamp, strikeAround } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Point } from "../../../types/world";
import { vfx } from "../../../vfx";

const VORTEX = { radius: 58, seconds: 1.1, every: 0.18, power: 0.7, pull: 260, lastPower: 3 } as const;

export function drag(x: number, y: number, reach: number, speed: number, dt: number): void {
  for (const e of game.enemies) {
    const [cx, cy] = enemyCenter(e);
    if (e.rank !== "minion" || Math.abs(cx - x) > reach || Math.abs(cy - y) > reach) {
      continue;
    }
    e.x += Math.sign(x - cx) * Math.min(Math.abs(x - cx), speed * dt);
  }
}

export function openVortex({ x, y }: Point): void {
  const ramp = formRamp();
  let left: number = VORTEX.seconds;
  let next = 0;
  vfx({ kind: "book", book: "tornado", x, y, ramp, size: VORTEX.radius * 1.9, life: VORTEX.seconds });
  vfx({ kind: "ring", x, y, ramp, radius: VORTEX.radius, life: VORTEX.seconds, bend: 1 });
  addObject({
    step(dt) {
      left -= dt;
      next -= dt;
      drag(x, y, VORTEX.radius * 1.5, VORTEX.pull, dt);
      if (next <= 0) {
        next = VORTEX.every;
        strikeAround(
          x,
          y,
          VORTEX.radius,
          { power: VORTEX.power, breaks: 0.5, weight: "light" },
          { kind: "core", move: "vortex" },
        );
      }
      if (left > 0) {
        return true;
      }
      strikeAround(
        x,
        y,
        VORTEX.radius,
        { power: VORTEX.lastPower, breaks: 2, launch: -240 },
        { kind: "core", move: "vortex" },
      );
      vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: VORTEX.radius * 2.2, life: 0.26 });
      shake(0.25, 3);
      sfx.boom();
      return false;
    },
  });
}
