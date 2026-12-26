import { asFoe } from "../../../game/foeFx";
import { game } from "../../../game/state";
import type { Enemy, EnemyType } from "../../../types/enemy";

export interface FallWatch {
  reset(): void;
  update(): void;
}

export function fallWatch(type: EnemyType, act: (e: Enemy) => void): FallWatch {
  const standing = new Set<Enemy>();
  return {
    reset: () => standing.clear(),
    update() {
      for (const e of standing) {
        if (e.hp <= 0) {
          asFoe(() => act(e), e, "red");
        }
        if (e.hp <= 0 || !game.enemies.includes(e)) {
          standing.delete(e);
        }
      }
      for (const e of game.enemies) {
        if (e.type === type && e.hp > 0) {
          standing.add(e);
        }
      }
    },
  };
}
