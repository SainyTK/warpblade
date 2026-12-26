import { addObject, formRamp, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { Landed, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";

const BITTEN: ReadonlySet<string> = new Set(["evade", "evadeFar", "tackle", "ram", "lift"]);
const BITE = { power: 0.9, breaks: 0.5, weight: "heavy" } as const;
const BITES = { first: 0.09, gap: 0.13 } as const;
const TEETH = { size: 34, apart: 15, close: 70, life: 0.16 } as const;

function snap(foe: Enemy): void {
  if (foe.hp <= 0) {
    return;
  }
  const [x, y] = enemyCenter(foe);
  const ramp = formRamp();
  for (const side of [-1, 1]) {
    vfx({
      kind: "book",
      book: "crescentThin",
      x,
      y: y + side * TEETH.apart,
      ramp,
      angle: side * 90,
      size: TEETH.size,
      life: TEETH.life,
      vy: -side * TEETH.close,
    });
  }
  strikeFoe(foe, BITE, { kind: "core", move: "jaws" });
  sfx.layer("block", 0.7, 0.4);
}

export function closeJaws(hit: Landed, run: MoveRun): void {
  const bites = tech("br_bb_jaws");
  if (bites === 0 || !BITTEN.has(run.id)) {
    return;
  }
  for (let i = 0; i < bites; i++) {
    let left = BITES.first + i * BITES.gap;
    addObject({
      step(dt) {
        left -= dt;
        if (left <= 0) {
          snap(hit.foe);
        }
        return left > 0;
      },
    });
  }
}
