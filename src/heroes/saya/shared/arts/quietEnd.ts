import { tech, victimOf } from "../../../../combat";
import { game, hero } from "../../../../game/state";
import type { Landed } from "../../../../types/moves";
import { makeReady } from "../focus";
import { openWound } from "../wounds";

const READY_SECONDS = 2.5;
const REACH = 110;

export function endQuietly(hit: Landed, woundCap: number): void {
  const run = hero.run;
  if (hit.kind !== "execute" || tech("sa_end") === 0 || !run || victimOf(run) !== hit.foe) {
    return;
  }
  makeReady(READY_SECONDS);
  if (tech("sa_end") < 2) {
    return;
  }
  for (const foe of game.enemies) {
    if (Math.abs(foe.x - hero.x) < REACH) {
      openWound(foe, 1, woundCap);
    }
  }
}
