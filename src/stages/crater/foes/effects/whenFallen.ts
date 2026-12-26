import { game } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";

const watched = new WeakSet<Enemy>();

export function whenFallen(e: Enemy, act: (e: Enemy) => void): void {
  if (watched.has(e)) {
    return;
  }
  watched.add(e);
  game.fx.push({
    update() {
      if (e.hp > 0) {
        return game.enemies.includes(e);
      }
      act(e);
      return false;
    },
    draw() {},
  });
}
