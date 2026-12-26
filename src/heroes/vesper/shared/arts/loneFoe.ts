import { breakFoe, tech } from "../../../../combat";
import { enemyCenter } from "../../../../game/enemies/enemy";
import { game, hero } from "../../../../game/state";
import type { Landed } from "../../../../types/moves";
import { RAMPS, vfx } from "../../../../vfx";

const NEAR = 130;
const GAIN = 1.25;
const WEAR = 0.25;

const alone = (): boolean => game.enemies.filter((e) => e.hp > 0 && Math.abs(e.x - hero.x) < NEAR).length <= 1;

export const duelGain = (): number => (tech("ve_duel") > 0 && alone() ? GAIN : 1);

export function wearLoneFoe(hit: Landed): void {
  if (tech("ve_duel") === 0 || hit.killed || !alone()) {
    return;
  }
  const [x, y] = enemyCenter(hit.foe);
  vfx({ kind: "sparks", x, y, ramp: RAMPS.dawn, count: 4, spread: 180, speed: 150, life: 0.16 });
  if (tech("ve_duel") > 1 && (hit.kind === "light" || hit.kind === "evade")) {
    breakFoe(hit.foe, WEAR);
  }
}
