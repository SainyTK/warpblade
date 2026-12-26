import { GROUND } from "../../../../constants/stage";
import { disc, glow, place } from "../../../../engine/frame";
import { stageStrike } from "../../../../game/devices";
import { floorBlast } from "../../../../game/enemies/moveset";
import { asFoe } from "../../../../game/foeFx";
import { game, lights } from "../../../../game/state";
import { shake } from "../../../../game/world";
import type { Enemy } from "../../../../types/enemy";
import type { FloorBlast } from "../../../../types/foeMoves";
import { MOLTEN } from "../../colors";

const BLAST: FloorBlast = { half: 42, tall: 46, warn: 1.15, live: 0.16, hit: 18, ramp: MOLTEN };
const FOES = { power: 3, breaks: 3, push: 190, launch: -220 } as const;
const HEIGHT = 12;

function drawCore(x: number, k: number, t: number): void {
  const beat = 0.5 + 0.5 * Math.sin(t * (10 + 26 * k));
  place(x, GROUND - HEIGHT);
  disc(0, 0, 7 + 3 * k + beat, MOLTEN[0], 1);
  disc(0, 0, 6 + 3 * k + beat, MOLTEN[2], 1);
  disc(0, 0, 4 + 3 * k, MOLTEN[3], 1);
  disc(0, 0, 1.5 + 3.5 * k * beat, MOLTEN[4], 1);
  glow(0, 0, 26 + 20 * k, MOLTEN[2], 0.5 + 0.3 * beat);
  place();
}

export function coreBlast(e: Enemy): void {
  const { x } = e;
  let t = 0;
  asFoe(
    () => {
      floorBlast(e, x, BLAST);
      game.fx.push({
        update(dt) {
          t += dt;
          if (t < BLAST.warn) {
            return true;
          }
          stageStrike([x - BLAST.half, GROUND - BLAST.tall, x + BLAST.half, GROUND], FOES, x);
          lights.add(x, GROUND - 16, 100, MOLTEN[3], 1, 0.4);
          shake(0.3, 4);
          return false;
        },
        draw: () => drawCore(x, t / BLAST.warn, t),
      });
    },
    e,
    "red",
  );
}
