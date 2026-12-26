import { formRamp, own, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";

export interface HarvestState {
  dragged: number;
}

export const freshHarvest = (): HarvestState => ({ dragged: 0 });

const HARVEST = { reach: 180, near: 34, pull: 14, power: 0.4, stun: 0.4, each: 0.1, most: 6, hand: 20 } as const;

export function dragIn(run: MoveRun): void {
  const state = own<HarvestState>();
  if (run.id !== "quake") {
    return;
  }
  state.dragged = 0;
  if (tech("al_ob_harvest") === 0) {
    return;
  }
  const ramp = formRamp();
  for (const foe of game.enemies) {
    const gap = Math.abs(foe.x - hero.x);
    if (foe.hp <= 0 || gap > HARVEST.reach || gap < HARVEST.near) {
      continue;
    }
    const [x, y] = enemyCenter(foe);
    vfx({ kind: "line", x: hero.x, y: hero.y - HARVEST.hand, toX: x, toY: y, width: 6, ramp, life: 0.26 });
    strikeFoe(
      foe,
      { power: HARVEST.power, pull: HARVEST.pull, stun: HARVEST.stun, weight: "light" },
      { kind: "evade", move: "drag" },
    );
    state.dragged++;
  }
  if (state.dragged > 0) {
    sfx.spell("void");
  }
}

export const harvestShare = (): number =>
  tech("al_ob_harvest") > 1 ? 1 + HARVEST.each * Math.min(HARVEST.most, own<HarvestState>().dragged) : 1;
