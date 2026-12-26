import { formRamp, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { fired } from "../shared/fired";
import { markFoe } from "./marks";

const SKIP = { reach: 130, height: 90, power: 1.3, push: 40 } as const;

function nearestOn(side: number, x: number, floor: number): Enemy | null {
  const near = game.enemies
    .filter((e) => e.hp > 0 && Math.sign(e.x - x) === side && Math.abs(e.x - x) < SKIP.reach)
    .filter((e) => Math.abs(enemyCenter(e)[1] - floor) < SKIP.height)
    .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
  return near[0] ?? null;
}

export function skipShot(): void {
  const rank = tech("ca_de_skip");
  if (rank === 0) {
    return;
  }
  const { x } = hero;
  const floor = surfaceBelow(x, hero.y - 2);
  const ramp = formRamp();
  vfx({ kind: "sparks", x, y: floor, ramp, count: 10, angle: 90, spread: 150, speed: 190, life: 0.18, length: 3 });
  for (const side of [-1, 1]) {
    const foe = nearestOn(side, x, floor);
    const [toX, toY] = foe ? enemyCenter(foe) : [x + side * SKIP.reach, floor - SKIP.height / 2];
    vfx({ kind: "line", x, y: floor, toX, toY, width: 2.5, ramp, life: 0.12 });
    if (!foe) {
      continue;
    }
    strikeFoe(foe, fired({ power: SKIP.power, push: SKIP.push, around: true }), {
      kind: "light",
      move: "pistol",
      fromX: x,
    });
    markFoe(foe, rank > 1 ? 2 : 1);
  }
  sfx.coin();
}
