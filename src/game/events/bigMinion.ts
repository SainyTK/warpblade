import { GROUND } from "../../constants/stage";
import type { Enemy, EnemyType } from "../../types/enemy";
import { clampStageX } from "../adventure";
import { defense } from "../adventure/defense";
import { claimFoe, stageFoe } from "../adventure/foes";
import { ladderFoeFor } from "../adventure/spawner";
import { createRift } from "../effects/rift";
import { kindOf } from "../enemies/kinds";
import { game } from "../state";

const XP = 0;

export const strongFoe = (): EnemyType => (defense ? ladderFoeFor(defense, defense.band, false) : "husk");

export function bringElite(type: EnemyType, at: number, toughness: number, ready: (foe: Enemy) => void): void {
  const run = defense;
  if (!run) {
    return;
  }
  const { rift } = kindOf(type);
  const x = clampStageX(at, 24);
  const y = kindOf(type).flies ? rift.y() : GROUND;
  run.foesSpawned++;
  game.fx.push(
    createRift(x, rift.riftY(y), rift.height, 0, () => {
      const foe = claimFoe(stageFoe(type, x, y, run.band, XP, true));
      foe.max = Math.round(foe.max * toughness);
      foe.hp = foe.max;
      ready(foe);
    }),
  );
}
