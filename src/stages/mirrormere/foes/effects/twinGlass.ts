import { GROUND } from "../../../../constants/stage";
import { ellipseRing, fleck, glowLine, hairline, place } from "../../../../engine/frame";
import { asFoe } from "../../../../game/foeFx";
import { game } from "../../../../game/state";
import type { Effect } from "../../../../types/effect";
import type { Enemy, EnemyState } from "../../../../types/enemy";
import { clamp } from "../../../../utils/math";
import { GLASS } from "../../colors";
import { breakGlass, drawCopy } from "./copy";

const PANE = { tall: 92, half: 3, rise: 0.22 } as const;
const TWIN = { tall: 44, width: 9 } as const;
const BESIDE_GLASS: ReadonlySet<EnemyState> = new Set(["charge", "leap", "beam", "summon", "lunge"]);

function drawPane(x: number, k: number, t: number): void {
  const top = -PANE.tall * k;
  place(x, GROUND);
  for (let i = -PANE.half; i <= PANE.half; i += 0.5) {
    const lit = Math.abs(i) >= PANE.half - 0.5;
    hairline(i, top + Math.abs(i), i, 0, lit ? GLASS[4] : GLASS[2], lit ? 0.95 : 0.4);
  }
  for (let i = 0; i < 4; i++) {
    const y = -((t * 46 + i * 24) % PANE.tall);
    if (y > top) {
      hairline(-PANE.half, y, PANE.half, y - 5, GLASS[4], 0.8);
    }
  }
  fleck(0, top, GLASS[4]);
  ellipseRing(0, 0, 9, 2, GLASS[4], 0.8);
  glowLine(0, 0, 0, top, 9, GLASS[2], 0.4 * k);
  place();
}

export function standGlass(e: Enemy, pane: number): void {
  let t = 0;
  let x = 2 * pane - e.x;
  const stands = (): boolean => e.hp > 0 && e.duel.broken <= 0 && BESIDE_GLASS.has(e.state);
  const copy: Effect = {
    update() {
      if (stands()) {
        x = 2 * pane - e.x;
        return true;
      }
      breakGlass(x, TWIN.tall, TWIN.width);
      return false;
    },
    draw: () => drawCopy(e, x, -e.face, clamp(t / PANE.rise)),
  };
  const glass: Effect = {
    update(dt) {
      t += dt;
      if (stands()) {
        return true;
      }
      breakGlass(pane, PANE.tall, PANE.half);
      return false;
    },
    draw: () => drawPane(pane, clamp(t / PANE.rise), t),
  };
  asFoe(() => game.fx.push(copy), e, "gold");
  asFoe(() => game.fx.push(glass), e, "gold");
}
