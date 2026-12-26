import { asFoe } from "../../../../game/foeFx";
import { game } from "../../../../game/state";
import type { Effect } from "../../../../types/effect";
import type { Enemy } from "../../../../types/enemy";
import { clamp } from "../../../../utils/math";
import { breakGlass, drawCopy } from "./copy";

const QUEEN = { tall: 70, width: 16, appear: 0.18, alpha: 1 } as const;

export function falseQueens(e: Enemy, places: readonly number[], seconds: number): void {
  const { state } = e;
  let t = 0;
  const copies: Effect = {
    update(dt) {
      t += dt;
      if (t < seconds && e.hp > 0 && e.state === state) {
        return true;
      }
      for (const x of places) {
        breakGlass(x, QUEEN.tall, QUEEN.width);
      }
      return false;
    },
    draw() {
      for (const x of places) {
        drawCopy(e, x, e.face, QUEEN.alpha * clamp(t / QUEEN.appear));
      }
    },
  };
  asFoe(() => game.fx.push(copies), e, "gold");
}
