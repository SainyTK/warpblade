import { NO_RUN_RATES } from "../constants/armory";
import { ELITE_EVERY } from "../constants/campaign";
import { MAX_LEVEL } from "../constants/growth";
import {
  EXPECTED_HERO_DAMAGE,
  FOE_BAND,
  FOE_HIT,
  HERO_DPS_AT_LEVEL_1,
  HYPER,
  PACK_ELITE,
  ROLE_HITS,
  TIME_TO_KILL,
} from "../constants/stageArc";
import { STAGE_WAVES } from "../constants/waves";
import type { RunRates } from "../types/armory";
import type { StageDef } from "../types/campaign";
import { clamp } from "./math";
import { xpToReach } from "./progression";

export interface StageMods {
  hp: number;
  damage: number;
  pace: number;
  coins: number;
  heartChance: number;
  crowd: number;
  eliteEvery: number;
  heroGravity: number;
  throws: number;
  rises: number;
  elitePairs: boolean;
  quickens: number;
}

export function stageMods(stage: StageDef, hyper: boolean, rates: RunRates = NO_RUN_RATES): StageMods {
  const twist = stage.twist;
  return {
    hp: (twist.foeHp ?? 1) * rates.foeHp,
    damage: (twist.foeDamage ?? 1) * rates.foeDamage,
    pace: (twist.foePace ?? 1) * rates.foePace * (hyper ? HYPER.foePace : 1),
    coins: FOE_BAND.goldShare * (twist.coins ?? 1) * (hyper ? HYPER.coins : 1),
    heartChance: (twist.heartChance ?? 1) * rates.hearts,
    crowd: (twist.crowd ?? 1) * rates.crowd,
    eliteEvery: Math.max(1, Math.round(((twist.eliteEvery ?? ELITE_EVERY) * PACK_ELITE.spacing) / rates.elites)),
    heroGravity: twist.heroGravity ?? 1,
    throws: twist.throws ?? 1,
    rises: twist.rises ?? 0,
    elitePairs: twist.elitePairs ?? false,
    quickens: twist.quickens ?? 0,
  };
}

export const bandWave = (level: number): number =>
  1 + ((STAGE_WAVES - 1) * (clamp(level, 1, MAX_LEVEL) - 1)) / (MAX_LEVEL - 1);

type Anchors = readonly (readonly [level: number, times: number])[];

function along(anchors: Anchors, level: number): number {
  const at = clamp(level, 1, MAX_LEVEL);
  const next = anchors.findIndex(([l]) => l >= at);
  if (next <= 0) return anchors[0][1];
  const [l0, d0] = anchors[next - 1];
  const [l1, d1] = anchors[next];
  return d0 * (d1 / d0) ** ((at - l0) / (l1 - l0));
}

export const expectedDamage = (level: number): number => along(EXPECTED_HERO_DAMAGE, level);

const hitAt = (level: number, mods: StageMods): number => FOE_HIT * expectedDamage(level) * mods.hp;

export const bandDamage = (level: number, mods: StageMods): number =>
  FOE_BAND.damage * (1 + FOE_BAND.damagePerLevel * (clamp(level, 1, MAX_LEVEL) - 1)) * mods.damage;

export type HitRole = keyof typeof ROLE_HITS;

export const roleHp = (role: HitRole, level: number, mods: StageMods, toughness = 1): number =>
  Math.max(1, Math.round(ROLE_HITS[role] * toughness * hitAt(level, mods)));

export const packEliteHp = (level: number, flies: boolean, mods: StageMods): number =>
  roleHp("elite", level, mods, flies ? PACK_ELITE.flyer : 1);

export const hitsHp = (hits: number, level: number, mods: StageMods): number =>
  Math.max(1, Math.round(hits * hitAt(level, mods)));

export const bigFoeHp = (level: number, kind: Exclude<keyof typeof TIME_TO_KILL, "minion">, mods: StageMods): number =>
  Math.round(HERO_DPS_AT_LEVEL_1 * expectedDamage(level) * TIME_TO_KILL[kind] * mods.hp);

export const foeStrength = (hp: number, level: number, mods: StageMods): number => hp / hitAt(level, mods);

/** the experience the band gains from level `from` to `to` */
export const bandXp = (from: number, to: number): number => Math.max(0, xpToReach(to) - xpToReach(from));

/** experience shared by foes in proportion to their strength */
export function xpBudget(total: number, strengths: readonly number[]): number[] {
  const sum = strengths.reduce((a, b) => a + b, 0);
  return sum > 0 ? strengths.map((s) => (total * s) / sum) : strengths.map(() => 0);
}
