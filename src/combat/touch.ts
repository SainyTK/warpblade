import { enemyBox } from "../game/enemies/enemy";
import { game, hero } from "../game/state";

const BODY_TOP = 30;
const BODY_FOOT = 4;

/** a foe stands within this many art pixels ahead of the hero, at the hero's height */
export function foeAhead(room: number): boolean {
  return game.enemies.some((e) => {
    if (e.hp <= 0) {
      return false;
    }
    const [left, top, right, bottom] = enemyBox(e);
    const near = hero.face > 0 ? left - hero.x : hero.x - right;
    const far = hero.face > 0 ? right - hero.x : hero.x - left;
    return near <= room && far > 0 && bottom >= hero.y - BODY_TOP && top <= hero.y - BODY_FOOT;
  });
}
