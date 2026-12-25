import { boxFrom, strike, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import type { MoveRun } from "../../../types/moves";
import { mark } from "../shared/marks";

const CUT = { from: 0.08, until: 0.26, box: [-14, 0, 14, 40], power: 1.1 } as const;
const PERFECT_REACH = 52;

/** with Over the Top, the flip cuts what it passes over, once */
export function flipCut(run: MoveRun): void {
  if (run.id !== "evade" || tech("ve_flip") === 0 || run.landed > 0 || run.t < CUT.from || run.t > CUT.until) {
    return;
  }
  const hits = strike(
    boxFrom(hero.x, hero.y, hero.face, CUT.box),
    { power: CUT.power, push: 40 },
    { kind: "evade", move: "flip" },
  );
  run.landed += hits.length;
}

/** with Over the Top's second rank, a perfect flip marks every foe near her with both blades */
export function perfectFlip(): void {
  if (hero.run?.id !== "evade" || tech("ve_flip") < 2) {
    return;
  }
  for (const foe of game.enemies) {
    if (foe.hp > 0 && Math.hypot(foe.x - hero.x, foe.y - hero.y) < PERFECT_REACH) {
      mark(foe, "both");
    }
  }
}
