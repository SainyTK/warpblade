import { SOURCE_OF_BLOW } from "../constants/damageSources";
import { BREAKS, BROKEN, BURST, HERO_DAMAGE, RANK, STEEL } from "../constants/duel";
import { dealDamage, isBehind } from "../game/damage";
import { enemyBox, enemyCenter } from "../game/enemies/enemy";
import { countHit } from "../game/hitCount";
import { game, hero, progress, rng } from "../game/state";
import { boxHit } from "../game/world";
import { runRates } from "../store/meta";
import type { Enemy } from "../types/enemy";
import type { BlowKind, HitSpec, Landed, MoveRun } from "../types/moves";
import type { Box } from "../types/world";
import { breakFoe, isBroken, pressFoe, relieveFoe, steeled, winding } from "./duel";
import { feelBlow, feelContact, feelCrush } from "./feel";
import { form, kit } from "./form";
import { giveBurst, meterHit } from "./meters";
import { raiseRank, rankDamage, rankHit } from "./rank";

const STAGGER = { light: 0.38, heavy: 0.6, crush: 1 } as const;
const PULL_PER_PIXEL = 7;

const WHOLE_BLOW = 1;

export interface Blow {
  spec: HitSpec;
  kind: BlowKind;
  move: string | null;
  fresh: number;
  power: number;
  /** where the blow comes from, for knockback and guards */
  fromX: number;
}

const blowKind = (spec: HitSpec, run: MoveRun | null): BlowKind =>
  spec.kind ?? run?.def.kind ?? run?.def.button ?? "core";

/** a box in front of the hero, from pixels as if facing right */
export function boxFrom(x: number, y: number, face: number, box: Box): Box {
  const [x0, y0, x1, y1] = box;
  return face > 0 ? [x + x0, y + y0, x + x1, y + y1] : [x - x1, y + y0, x - x0, y + y1];
}

function crushes(e: Enemy, kind: BlowKind): boolean {
  if (kind === "light" || kind === "evade" || isBroken(e)) {
    return false;
  }
  if (steeled(e)) {
    return true;
  }
  if (kind !== "heavy") {
    return false;
  }
  return hero.opening > 0 || (winding(e) && e.duel.tell === "gold");
}

function damageOf(e: Enemy, blow: Blow, crit: boolean, behind: boolean): number {
  let damage = progress.stats.ad * form().stats.attack * blow.spec.power * blow.fresh * blow.power * rankDamage();
  damage *= kit().against?.(e) ?? 1;
  if (steeled(e) && blow.kind === "light") {
    damage *= e.rank === "minion" ? STEEL.quickTaken : STEEL.bigQuickTaken;
  }
  if (isBroken(e)) {
    damage *= BROKEN.taken;
  }
  if (blow.kind === "heavy") {
    damage *= runRates().heavy;
  }
  if (e.air) {
    damage *= HERO_DAMAGE.air;
  }
  if (behind) {
    damage *= HERO_DAMAGE.behind;
  }
  return crit ? damage * HERO_DAMAGE.crit : damage;
}

function knockOf(e: Enemy, blow: Blow): number {
  const { spec, fromX } = blow;
  if (spec.pull !== undefined) {
    return (hero.x + hero.face * spec.pull - e.x) * PULL_PER_PIXEL;
  }
  const away = Math.sign(e.x - fromX) || hero.face;
  return (spec.push ?? 0) * (spec.around ? away : hero.face * (away === hero.face ? 1 : -1));
}

/** land one blow on one foe, with every rule of the duel; `first` is the first foe this swing struck */
export function landBlow(e: Enemy, blow: Blow, first: boolean): Landed {
  const { spec, kind } = blow;
  const quick = kind === "light" || kind === "evade";
  const crushed = crushes(e, kind);
  const held = quick && (steeled(e) || winding(e));
  const behind = isBehind(e, blow.fromX);
  const crit = rng.chance(progress.stats.crit);
  const weight = crushed ? "crush" : (spec.weight ?? (quick ? "light" : "heavy"));
  const damage = damageOf(e, blow, crit, behind);
  const before = e.hp;
  const result = dealDamage(e, damage, {
    source: SOURCE_OF_BLOW[kind],
    fromX: blow.fromX,
    kx: held ? 0 : knockOf(e, blow),
    launch: held ? undefined : spec.launch,
    spike: spec.spike,
    stun: spec.stun,
    heavy: !quick,
    melee: true,
    stagger: held ? 0 : STAGGER[weight],
    crit,
    behind,
  });
  const dealt = Math.max(0, before - e.hp);
  const killed = e.hp <= 0;
  let broke = false;
  if (!killed && result === "hit") {
    if (quick) {
      pressFoe(e);
    } else {
      relieveFoe(e);
      broke = breakFoe(e, (spec.breaks ?? BREAKS[kind]) + (crushed ? BREAKS.crush : 0));
    }
  }
  if (crushed) {
    feelCrush(e);
    raiseRank(RANK.crush);
    giveBurst(BURST.crush);
  }
  const hit: Landed = { foe: e, spec, kind, move: blow.move, damage: dealt, killed, crushed, broke, behind };
  if (result === "hit") {
    feelBlow(e, weight, crit, blow.fromX);
    meterHit(kind, first);
    rankHit(kind, blow.fresh, first);
    countHit();
  }
  kit().landed?.(hit);
  if (killed) {
    kit().felled?.(hit);
  }
  return hit;
}

function strikeBox(box: Box, blow: Blow, ready: (foe: Enemy) => boolean): Landed[] {
  const landed: Landed[] = [];
  const crushing = hero.opening > 0 && blow.kind === "heavy";
  const near = game.enemies
    .filter((e) => e.hp > 0 && boxHit(box, enemyBox(e)))
    .sort((a, b) => Math.abs(a.x - blow.fromX) - Math.abs(b.x - blow.fromX));
  for (const e of near) {
    if (ready(e)) {
      landed.push(landBlow(e, blow, landed.length === 0));
    }
  }
  if (crushing && landed.length > 0) {
    hero.opening = 0;
  }
  if (landed.length > 0) {
    feelContact(landed);
  }
  return landed;
}

/** a move's blow: called by the move runner for every hit in its window */
export function throwBlow(spec: HitSpec, run: MoveRun, ready: (foe: Enemy) => boolean): void {
  const shaped = kit().shape?.(spec, run) ?? spec;
  const landed = strikeBox(
    boxFrom(hero.x, hero.y, hero.face, shaped.box),
    {
      spec: shaped,
      kind: blowKind(shaped, run),
      move: run.id,
      fresh: run.fresh,
      power: run.power,
      fromX: hero.x,
    },
    ready,
  );
  for (const hit of landed) {
    run.struck.add(hit.foe);
  }
  run.landed += landed.length;
}

export interface StrikeOptions {
  kind: BlowKind;
  move?: string;
  power?: number;
  fromX?: number;
  /** foes it leaves alone, such as those already struck */
  but?: ReadonlySet<Enemy>;
}

/** a blow of the kit's own anywhere in the world, outside a move's timeline; the box is in world pixels */
export function strike(box: Box, spec: Omit<HitSpec, "at" | "box">, options: StrikeOptions): Landed[] {
  const full: HitSpec = { ...spec, at: 0, box };
  const shaped = kit().shape?.(full, hero.run) ?? full;
  return strikeBox(
    box,
    {
      spec: shaped,
      kind: options.kind,
      move: options.move ?? null,
      fresh: WHOLE_BLOW,
      power: options.power ?? 1,
      fromX: options.fromX ?? hero.x,
    },
    (e) => !options.but?.has(e),
  );
}

export function strikeAround(
  x: number,
  y: number,
  radius: number,
  spec: Omit<HitSpec, "at" | "box">,
  options: StrikeOptions,
): Landed[] {
  return strike([x - radius, y - radius, x + radius, y + radius], { around: true, ...spec }, { fromX: x, ...options });
}

/** a blow on one foe wherever it stands */
export function strikeFoe(e: Enemy, spec: Omit<HitSpec, "at" | "box">, options: StrikeOptions): Landed | null {
  if (e.hp <= 0) {
    return null;
  }
  const [cx, cy] = enemyCenter(e);
  const full: HitSpec = { ...spec, at: 0, box: [cx, cy, cx, cy] };
  const shaped = kit().shape?.(full, hero.run) ?? full;
  const hit = landBlow(
    e,
    {
      spec: shaped,
      kind: options.kind,
      move: options.move ?? null,
      fresh: WHOLE_BLOW,
      power: options.power ?? 1,
      fromX: options.fromX ?? hero.x,
    },
    true,
  );
  feelContact([hit]);
  return hit;
}
