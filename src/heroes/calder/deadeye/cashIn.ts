import { formRamp, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { sfx } from "../../../services/audio";
import type { Landed } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { FULL_MARKS, marksOn, takeMarks } from "./marks";

const BREAKS = 2;

export function cashIn(hit: Landed): void {
  const rank = tech("ca_de_cash");
  if (rank === 0 || hit.killed || marksOn(hit.foe) < FULL_MARKS) {
    return;
  }
  takeMarks(hit.foe);
  const [x, y] = enemyCenter(hit.foe);
  const ramp = formRamp();
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: 54, life: 0.2 });
  vfx({ kind: "sparks", x, y, ramp, count: 16, angle: 90, spread: 200, speed: 220, gravity: 500, life: 0.4 });
  sfx.coin();
  strikeFoe(
    hit.foe,
    { power: hit.spec.power, breaks: rank > 1 ? BREAKS : 0, weight: "heavy" },
    { kind: "core", move: "cashIn" },
  );
}
