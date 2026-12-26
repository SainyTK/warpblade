import { asFoe } from "../../../game/foeFx";
import { game } from "../../../game/state";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";

const watched = new WeakSet<Enemy>();

const createLastBreath = (e: Enemy, act: (e: Enemy) => void): Effect => ({
  update() {
    if (e.hp <= 0) {
      asFoe(() => act(e), e, "red");
      return false;
    }
    return game.enemies.includes(e);
  },
  draw() {},
});

export function onLastBreath(e: Enemy, act: (e: Enemy) => void): void {
  if (watched.has(e)) {
    return;
  }
  watched.add(e);
  asFoe(() => game.fx.push(createLastBreath(e, act)), e);
}
