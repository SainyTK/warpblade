import { addObject, formRamp, strike, strikeFoe, tech } from "../../../../combat";
import { enemyCenter } from "../../../../game/enemies/enemy";
import { hero } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import { vfx } from "../../../../vfx";
import { tempoOf } from "../tempo";

const CUT = { power: 1.3, high: 36, chest: 17, width: 6 } as const;
const PRICK = { after: 0.2, every: 0.05, power: 0.4, size: 30 } as const;

function prick(foe: Enemy, k: number): void {
  const [x, y] = enemyCenter(foe);
  vfx({
    kind: "book",
    book: "thrust",
    x,
    y: y - 6 + ((k * 7) % 13),
    face: k % 2 ? 1 : -1,
    ramp: formRamp(),
    size: PRICK.size,
    life: 0.1,
  });
  strikeFoe(foe, { power: PRICK.power, weight: "light" }, { kind: "evade", move: "prick" });
}

function prickAgain(foes: readonly Enemy[], times: number): void {
  let next: number = PRICK.after;
  let k = 0;
  addObject({
    step(dt) {
      next -= dt;
      if (next > 0) {
        return true;
      }
      next = PRICK.every;
      for (const foe of foes) {
        prick(foe, k);
      }
      k++;
      sfx.swing(1.2 + k * 0.05);
      return k < times;
    },
  });
}

export function cutPassed(from: number): void {
  const rank = tech("ce_pass");
  if (rank === 0) {
    return;
  }
  const hits = strike(
    [Math.min(from, hero.x), hero.y - CUT.high, Math.max(from, hero.x), hero.y],
    { power: CUT.power, weight: "light" },
    { kind: "evade", move: "passCut", fromX: from },
  );
  if (hits.length === 0) {
    return;
  }
  const y = hero.y - CUT.chest;
  vfx({ kind: "line", x: from, y, toX: hero.x, toY: y, width: CUT.width, ramp: formRamp(), life: 0.2 });
  const times = tempoOf();
  if (rank > 1 && times > 0) {
    prickAgain(
      hits.map((hit) => hit.foe),
      times,
    );
  }
}
