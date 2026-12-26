import { fleck, glow, hairline, place, polygon } from "../../../engine/frame";
import { stageLeft, stageRight } from "../../../game/adventure";
import { stageStrike } from "../../../game/devices";
import { enemyCenter } from "../../../game/enemies/enemy";
import { fxRng, game, lights, particles } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { MIRROR_INK, SILVER } from "../colors";

const SHARD = { speed: 330, turn: 9, life: 1.4, sight: 330, touch: 11, tail: 26 } as const;
const BLOW = { power: 2.6, breaks: 2, push: 130, launch: -110 } as const;
const SPARKS = 9;

export interface Caught {
  x: number;
  y: number;
  face: number;
}

function targetOf(from: Caught): Enemy | null {
  let best: Enemy | null = null;
  let bestGap: number = SHARD.sight;
  for (const e of game.enemies) {
    const [x, y] = enemyCenter(e);
    const gap = Math.hypot(x - from.x, y - from.y);
    if (e.hp > 0 && (x - from.x) * from.face > 0 && gap < bestGap) {
      best = e;
      bestGap = gap;
    }
  }
  return best;
}

function drawShard(x: number, y: number, angle: number): void {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  place(x, y);
  for (const side of [-1.2, 0, 1.2]) {
    hairline(-c * SHARD.tail - s * side, -s * SHARD.tail + c * side, -s * side, c * side, SILVER[3], (u) => u * 0.9);
  }
  const point = (ahead: number, off: number): readonly [number, number] => [c * ahead - s * off, s * ahead + c * off];
  polygon([point(10, 0), point(0, 4), point(-6, 0), point(0, -4)], MIRROR_INK);
  polygon([point(8.5, 0), point(0, 3), point(-5, 0), point(0, -3)], SILVER[3]);
  polygon([point(8.5, 0), point(0, 0), point(0, -3)], SILVER[4]);
  fleck(c * 6, s * 6, SILVER[4]);
  glow(0, 0, 18, SILVER[2], 0.5);
  place();
}

function shatter(x: number, y: number): void {
  stageStrike([x - SHARD.touch, y - SHARD.touch, x + SHARD.touch, y + SHARD.touch], BLOW, x);
  for (let i = 0; i < SPARKS; i++) {
    particles.spawn(PK.SHARD, x, y, fxRng.range(-110, 110), -fxRng.range(20, 130), fxRng.range(0.25, 0.5), {
      col: fxRng.pick([SILVER[2], SILVER[3], SILVER[4]]),
      size: fxRng.range(0.8, 2),
    });
  }
  lights.add(x, y, 34, SILVER[3], 0.7, 0.2);
  sfx.shatter(1.5);
}

export function throwBack(from: Caught): void {
  const target = targetOf(from);
  let { x, y } = from;
  let angle = from.face > 0 ? 0 : Math.PI;
  let t = 0;
  sfx.parry();
  lights.add(x, y, 40, SILVER[4], 0.8, 0.15);
  game.fx.push({
    update(dt) {
      t += dt;
      if (target && target.hp > 0) {
        const [tx, ty] = enemyCenter(target);
        const want = Math.atan2(ty - y, tx - x);
        const gap = Math.atan2(Math.sin(want - angle), Math.cos(want - angle));
        angle += Math.sign(gap) * Math.min(Math.abs(gap), SHARD.turn * dt);
        if (Math.hypot(tx - x, ty - y) < SHARD.touch) {
          shatter(tx, ty);
          return false;
        }
      }
      x += Math.cos(angle) * SHARD.speed * dt;
      y += Math.sin(angle) * SHARD.speed * dt;
      return t < SHARD.life && x > stageLeft() && x < stageRight();
    },
    draw: () => drawShard(x, y, angle),
  });
}
