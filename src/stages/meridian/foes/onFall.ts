import { asFoe } from "../../../game/foeFx";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";

const watched = new WeakSet<Enemy>();

export function onFall(e: Enemy, play: (e: Enemy) => void): void {
  if (watched.has(e)) {
    return;
  }
  watched.add(e);
  game.fx.push({
    update() {
      if (e.hp > 0) {
        return game.enemies.includes(e);
      }
      asFoe(() => play(e), e, "red");
      return false;
    },
    draw() {},
  });
}
