import { FOE_MATERIAL } from "../constants/audio";
import { ENEMY_AIR, GUARD, JUGGLE_LIMIT, SKILL_FLASH_GAP } from "../constants/combat";
import { ENEMIES } from "../constants/enemies";
import { CONTACT_FLASH } from "../constants/hitFeel";
import { SPARKS } from "../constants/palette";
import { sfx } from "../services/audio";
import type { KillBlow } from "../types/body";
import type { SourceId } from "../types/build";
import type { Enemy } from "../types/enemy";
import type { DamageTag } from "../types/game";
import type { HitWeight } from "../types/hit";
import { isAdventure, recordStageDamage } from "./adventure";
import { bossDeflects, openTaken, pacedTaken } from "./bossFight";
import { recordDamage } from "./damageLedger";
import { createImpact } from "./effects/impact";
import { launchEnemy } from "./enemies/airborne";
import { foeSees } from "./enemies/awareness";
import { enemyCenter } from "./enemies/enemy";
import { kindOf } from "./enemies/kinds";
import { markBonus } from "./enemies/skillStatus";
import { staggerFoe } from "./enemies/stagger";
import { noteHit } from "./heavyShake";
import { killEnemy } from "./kill";
import { popNumber } from "./numbers";
import { game } from "./state";

const MOST_MARKED = 1;
const FLASH_SECONDS = 0.1;

export interface HitOptions {
  /** where the blow comes from, for the way it throws and for guards */
  fromX?: number;
  kx?: number;
  ky?: number;
  launch?: number;
  spike?: boolean;
  stun?: number;
  /** breaks a wind-up, and a guard */
  heavy?: boolean;
  /** a blow a guard can stop */
  melee?: boolean;
  /** a minion staggers for this long: its action is cut and it cannot act */
  stagger?: number;
  crit?: boolean;
  behind?: boolean;
  /** burning and other damage over time: no numbers in white, no stagger */
  dot?: boolean;
  /** what dealt the hit, for the end of run screen */
  source?: SourceId;
}

/** what a blow did: landed, or stopped by a guard */
export type HitResult = "hit" | "blocked";

/** a foe struck from the side it is not facing */
export function isBehind(e: Enemy, fromX: number): boolean {
  const side = Math.sign(fromX - e.x);
  return side !== 0 && side !== e.face;
}

/** guarding kinds hold up a guard while they walk or hold a stance, facing the blow; a staggered or broken foe cannot */
function guards(e: Enemy, o: HitOptions): boolean {
  if (!o.melee || o.fromX === undefined || e.duel.broken > 0) {
    return false;
  }
  const kind = kindOf(e.type);
  if (kind.guardFrom === undefined || game.wave < kind.guardFrom || (kind.guarding && !kind.guarding(e))) {
    return false;
  }
  const steady = !e.air && e.stun <= 0 && e.stagger <= 0 && e.frozen <= 0 && e.shock <= 0;
  const set = e.state === kind.rest || !!kind.stance?.(e);
  return steady && set && foeSees(e) && !isBehind(e, o.fromX);
}

const killBlow = (e: Enemy, damage: number, o: HitOptions): KillBlow => ({
  dir: o.dot ? 0 : Math.sign(o.fromX === undefined ? (o.kx ?? 0) : e.x - o.fromX),
  damage,
  heavy: !!o.heavy,
  bodiesPassed: 0,
});

/** a blocked blow: a little chip damage and sparks */
function block(e: Enemy, base: number, o: HitOptions, source: SourceId): HitResult {
  const value = Math.max(1, Math.round(base * GUARD.chip));
  recordStageDamage(e, value);
  e.hp -= value;
  recordDamage(source, value);
  popNumber(e, value, "block", false, false);
  const [cx, cy] = enemyCenter(e);
  game.fx.push(createImpact(cx + e.face * 6, cy - 4, -e.face, false, SPARKS.hot));
  sfx.block();
  if (e.hp <= 0) {
    killEnemy(e, source, killBlow(e, value, o));
  }
  return "blocked";
}

function flashFoe(e: Enemy): void {
  if (game.t - e.skillFlashAt < SKILL_FLASH_GAP * 0.5) {
    e.flash = Math.max(e.flash, CONTACT_FLASH.repeat);
    return;
  }
  e.skillFlashAt = game.t;
  e.flash = FLASH_SECONDS;
}

function tagOf(e: Enemy, o: HitOptions): DamageTag {
  if (o.dot) {
    return "burn";
  }
  if (o.crit) {
    return "crit";
  }
  if (e.duel.steel > 0 && !o.heavy) {
    return "steel";
  }
  return o.behind ? "back" : "normal";
}

const weightOf = (o: HitOptions): HitWeight => (o.crit ? "crit" : o.heavy ? "heavy" : o.dot ? "spell" : "light");

function knock(e: Enemy, o: HitOptions): void {
  const def = ENEMIES[e.type];
  e.vx += (o.kx ?? 0) * (1 - def.weight);
  if (o.spike && e.air) {
    e.vy = ENEMY_AIR.spike;
  } else if (o.launch && def.launchable) {
    launchEnemy(e, o.launch);
  } else if (e.air && !o.dot) {
    e.airHits++;
    const hold = Math.max(0, 1 - e.airHits / JUGGLE_LIMIT);
    if (hold > 0) {
      e.vy = Math.min(e.vy, ENEMY_AIR.juggle * hold);
    }
  } else if (kindOf(e.type).flies && e.rank === "minion") {
    e.vy += o.ky ?? 0;
  }
  if (o.stun && def.launchable) {
    e.stun = Math.max(e.stun, o.stun);
  }
}

/** take HP from a foe and move it: every source of damage comes through here, with its own multipliers already in `base` */
export function dealDamage(e: Enemy, base: number, o: HitOptions = {}): HitResult {
  if (e.hp <= 0) {
    return "hit";
  }
  if (bossDeflects(e)) {
    return "blocked";
  }
  const source = o.source ?? "attacks";
  if (guards(e, o)) {
    if (!o.heavy) {
      return block(e, base, o, source);
    }
    e.stun = Math.max(e.stun, GUARD.breakStun);
  }
  const loud = !o.dot;
  const marked = base * (1 + Math.min(MOST_MARKED, markBonus(e)));
  const taken = kindOf(e.type).takes?.(e, marked, loud) ?? marked;
  const value = Math.max(1, Math.round(openTaken(e, taken, loud) * (isAdventure() ? pacedTaken(e) : 1)));
  recordStageDamage(e, value);
  e.hp -= value;
  recordDamage(source, value);
  popNumber(e, value, tagOf(e, o), !!o.crit, !loud, !!o.heavy);
  if (loud) {
    noteHit(source, value);
    flashFoe(e);
    e.struck = weightOf(o);
    sfx.strike(FOE_MATERIAL[e.type] ?? "flesh", !!o.heavy, !!o.crit);
  }
  knock(e, o);
  if (loud && o.stagger) {
    staggerFoe(e, o.stagger);
  }
  if (e.hp <= 0) {
    killEnemy(e, source, killBlow(e, value, o));
  }
  return "hit";
}
