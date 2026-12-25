import { addObject, formRamp, strikeAround } from "../../../combat";
import { enemyBox } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit, shake, surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { SpriteView } from "../../../types/stageView";
import { vfx } from "../../../vfx";
import { muzzleAt } from "../shared/shot";
import { applyShell, shellRamp } from "./shells";

const SPOTS = [70, 115, 160] as const;
const HIGH = 150;
const FALL = 520;
const FIRST = 0.3;
const EVERY = 0.1;
const SIZE = 5;
const BURST = { radius: 34, power: 2.2, breaks: 1, push: 120, level: 2 } as const;

function burst(x: number, y: number): void {
  const ramp = shellRamp();
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: BURST.radius * 2.2, life: 0.24 });
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: BURST.radius, life: 0.24, bend: 0.6 });
  const hits = strikeAround(
    x,
    y,
    BURST.radius,
    { power: BURST.power, breaks: BURST.breaks, push: BURST.push },
    { kind: "skill", move: "mortar" },
  );
  applyShell(
    hits.map((h) => h.foe),
    BURST.level,
  );
  shake(0.12, 2);
  sfx.boom();
}

function dropShell(x: number, wait: number): void {
  let left = wait;
  let y = hero.y - HIGH;
  addObject({
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      y += FALL * dt;
      const box: [number, number, number, number] = [x - SIZE, y - SIZE, x + SIZE, y + SIZE];
      const struck = game.enemies.some((e) => e.hp > 0 && boxHit(box, enemyBox(e)));
      if (struck || y >= surfaceBelow(x, y - FALL * dt)) {
        burst(x, Math.min(y, surfaceBelow(x, y - FALL * dt) - 6));
        return false;
      }
      return true;
    },
    views: (): SpriteView[] =>
      left > 0
        ? []
        : [{ sheet: "calder/siege", frame: "shell", x, y, face: 1, angle: -90, layer: "front", rim: shellRamp()[1] }],
  });
}

export function fireMortar(): void {
  muzzleAt(hero.x + hero.face * 6, hero.y - 40, hero.face, -1, 34);
  sfx.layer("boom", 1.6, 0.5);
  SPOTS.forEach((ahead, i) => {
    dropShell(hero.x + hero.face * ahead, FIRST + EVERY * i);
  });
}
