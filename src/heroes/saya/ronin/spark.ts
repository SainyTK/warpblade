import { ghost, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import { safeHeroDestination } from "../../../game/terrain";
import type { Landed } from "../../../types/moves";
import { gatherSparks } from "./bareSteel";

const SHOCK = 0.3;
const THROUGH = 18;

function sparkThrough(hit: Landed): void {
  const run = hero.run;
  if (hit.move !== "tap2" || run?.id !== "tap2" || run.n > 0 || tech("sa_rn_tap") < 2) {
    return;
  }
  run.n = 1;
  const [cx] = enemyCenter(hit.foe);
  const to = safeHeroDestination(cx + hero.face * THROUGH, hero.y);
  ghost(0.2);
  Object.assign(hero, { x: to.x, y: to.y });
}

export function landSpark(hit: Landed): void {
  if (hit.move !== "tap1" && hit.move !== "tap2") {
    return;
  }
  if (tech("sa_rn_tap") > 0) {
    hit.foe.shock = Math.max(hit.foe.shock, SHOCK);
  }
  gatherSparks(hit);
  sparkThrough(hit);
}
