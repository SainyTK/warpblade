import { recordStageDamage } from "../../../../game/adventure";
import { launchEnemy } from "../../../../game/enemies/airborne";
import { DAY_SPARKS } from "../../../../game/enemies/day/colors";
import { enemyBox, enemyCenter } from "../../../../game/enemies/enemy";
import { killEnemy } from "../../../../game/kill";
import { popNumber } from "../../../../game/numbers";
import { fxRng, game, particles } from "../../../../game/state";
import { boxHit } from "../../../../game/world";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import { TUSK_TRAMPLE } from "./constants";
import { tuskMemory } from "./memory";

const trampleable = (tusk: Enemy, o: Enemy): boolean => o !== tusk && o.hp > 0 && o.rank === "minion" && !o.elite;

function leafBurst(o: Enemy): void {
  const [x, y] = enemyCenter(o);
  for (let i = 0; i < TUSK_TRAMPLE.leaves; i++)
    particles.spawn(PK.SHARD, x, y, fxRng.range(-60, 60), -fxRng.range(40, 120), fxRng.range(0.4, 0.7), {
      col: fxRng.pick(DAY_SPARKS.leaf),
      size: fxRng.range(1, 2),
    });
}

function trample(tusk: Enemy, o: Enemy): void {
  const value = Math.max(1, Math.round(o.max * TUSK_TRAMPLE.share));
  recordStageDamage(o, value);
  o.hp -= value;
  o.flash = 0.1;
  popNumber(o, value, "normal", false, true);
  leafBurst(o);
  o.vx = tusk.face * TUSK_TRAMPLE.push;
  launchEnemy(o, TUSK_TRAMPLE.lift);
  if (o.hp <= 0) killEnemy(o);
}

export function trampleCrossed(tusk: Enemy): void {
  const trampled = tuskMemory(tusk).trampled;
  const body = enemyBox(tusk);
  for (const o of game.enemies) {
    if (!trampleable(tusk, o) || trampled.has(o) || !boxHit(body, enemyBox(o))) continue;
    trampled.add(o);
    trample(tusk, o);
  }
}
