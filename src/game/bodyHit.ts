import { ENEMIES } from "../constants/enemies";
import { CONTACT_FLASH } from "../constants/hitFeel";
import { BODY_KNOCK } from "../constants/kill";
import type { KillBlow } from "../types/body";
import type { SourceId } from "../types/build";
import type { Enemy } from "../types/enemy";
import { recordStageDamage } from "./adventure";
import { recordDamage } from "./damageLedger";
import { staggerFoe } from "./enemies/stagger";
import { killEnemy } from "./kill";
import { popNumber } from "./numbers";

export function bodyHit(e: Enemy, source: SourceId, blow: KillBlow): void {
  const wanted = Math.min(blow.damage * BODY_KNOCK.share, e.max * BODY_KNOCK.mostOfFoe);
  const value = Math.max(1, Math.round(wanted));
  recordStageDamage(e, value);
  e.hp -= value;
  recordDamage(source, value);
  popNumber(e, value, "normal", false, true);
  e.flash = Math.max(e.flash, CONTACT_FLASH.repeat);
  e.struck = "light";
  e.vx += blow.dir * BODY_KNOCK.push * (1 - ENEMIES[e.type].weight);
  staggerFoe(e, BODY_KNOCK.stun);
  if (ENEMIES[e.type].launchable && !e.air) e.stun = Math.max(e.stun, BODY_KNOCK.stun);
  if (e.hp <= 0) killEnemy(e, source, { ...blow, heavy: false });
}
