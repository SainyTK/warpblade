import { floorBlast } from "../../../game/enemies/moveset";
import { asFoe } from "../../../game/foeFx";
import { game } from "../../../game/state";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast } from "../../../types/foeMoves";

const watched = new WeakSet<Enemy>();

const createLastBurst = (e: Enemy, spec: FloorBlast): Effect => ({
  update() {
    if (e.hp <= 0) {
      asFoe(() => floorBlast(e, e.x, spec), e, "red");
      return false;
    }
    return game.enemies.includes(e);
  },
  draw() {},
});

export function burstsOnDeath(e: Enemy, spec: FloorBlast): void {
  if (watched.has(e)) {
    return;
  }
  watched.add(e);
  asFoe(() => game.fx.push(createLastBurst(e, spec)), e);
}
