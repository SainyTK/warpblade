import { breakFoe, giveEnergy, tech, victimOf } from "../../../combat";
import { hero } from "../../../game/state";
import type { Landed } from "../../../types/moves";

const ENERGY = 20;

export function lessonLanded(hit: Landed): void {
  const run = hero.run;
  if (hit.kind !== "execute" || !run) {
    return;
  }
  const victim = victimOf(run);
  if (hit.foe === victim && tech("yu_last") > 0) {
    giveEnergy(ENERGY);
  }
  if (hit.foe !== victim && tech("yu_last") > 1) {
    breakFoe(hit.foe, 1);
  }
}
