import { doAt, formRamp } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveCue } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { chestY, muzzleX } from "../shared/aim";
import { muzzleAt } from "../shared/shot";
import { gunshot } from "../shared/sounds";
import { FULL_MARKS, markFoe } from "./marks";
import { ricochet } from "./ricochet";

const SIGHT = 220;
const MARK_AT = 0.24;
const MARK_EVERY = 0.05;
const FIRE_AT = 1;
const POWER = 1.7;
const MOST = 10;

const inSight = (e: Enemy): boolean => e.hp > 0 && Math.abs(e.x - hero.x) < SIGHT;

function open(): void {
  vfx({ kind: "hush", life: 1.2, amount: 0.8 });
  vfx({ kind: "punch", x: hero.x, y: chestY(), zoom: 0.12, life: 0.9 });
  sfx.ultimate(3);
}

function markOne(i: number): void {
  const foe = game.enemies.filter(inSight)[i];
  if (!foe) {
    return;
  }
  markFoe(foe, FULL_MARKS);
  const [x, y] = enemyCenter(foe);
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: 16, life: 0.3, bend: 0.2 });
  sfx.coin();
}

function fire(): void {
  const x = muzzleX(16);
  const y = chestY();
  muzzleAt(x, y, hero.face, 0, 48);
  vfx({ kind: "impactFrame", life: 0.06 });
  vfx({ kind: "speedLines", x: hero.x, y, life: 0.3, color: formRamp()[1] });
  ricochet(x, y, { power: POWER });
  shake(0.3, 4);
  gunshot(0.6);
}

export const highNoonCues = (): readonly MoveCue[] => [
  doAt(0.02, open),
  ...Array.from({ length: MOST }, (_, i) => doAt(MARK_AT + i * MARK_EVERY, () => markOne(i))),
  doAt(FIRE_AT, fire),
];
