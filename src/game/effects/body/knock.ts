import { BODY_KNOCK } from "../../../constants/kill";
import type { KillBlow } from "../../../types/body";
import type { SourceId } from "../../../types/build";
import type { Enemy } from "../../../types/enemy";
import type { Box } from "../../../types/world";
import { bodyHit } from "../../bodyHit";
import { enemyBox } from "../../enemies/enemy";
import { game } from "../../state";
import { boxHit } from "../../world";

export interface Knocker {
  source: SourceId;
  blow: KillBlow;
  struck: Set<Enemy>;
}

export const mayKnock = (k: Knocker, speed: number): boolean =>
  k.blow.bodiesPassed < BODY_KNOCK.mostBodies &&
  k.struck.size < BODY_KNOCK.perBody &&
  Math.abs(speed) >= BODY_KNOCK.speed;

export function knockFoes(k: Knocker, box: Box, vx: number): number {
  let struck = 0;
  for (const e of game.enemies) {
    if (e.hp <= 0 || e.rank !== "minion" || k.struck.has(e) || !boxHit(box, enemyBox(e))) continue;
    k.struck.add(e);
    struck++;
    bodyHit(e, k.source, { ...k.blow, dir: Math.sign(vx) || k.blow.dir, bodiesPassed: k.blow.bodiesPassed + 1 });
    if (k.struck.size >= BODY_KNOCK.perBody) break;
  }
  return struck;
}
