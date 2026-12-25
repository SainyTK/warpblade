import { cue } from "../../game/cue";
import { deny } from "../../game/hero/deny";
import { emitSkillEvent } from "../../game/skills/events";
import { withBuild } from "../../game/skills/query";
import { game, hero } from "../../game/state";
import { hitStop, shake } from "../../game/world";
import { sfx } from "../../services/audio";
import type { DrillInput, DrillProfile, DrillTier, Fighter, Session, SkillCast } from "../../types/drill";
import {
  CHARGE_PRICE,
  CHARGE_REFUSED_CUE_LIFT,
  SKILL_CUT,
  SKILL_CUT_SHELTER,
  TIER_FORCE,
  TIER_IMPACT,
} from "../constants";
import { sparkRamp } from "../sparkRamp";
import { strikeEnemy } from "./enemyContact";
import { startRecharge } from "./recharge";

export function chargedTier(profile: DrillProfile, heldFor: number): DrillTier | undefined {
  let tier: DrillTier | undefined;
  for (const option of profile.tiers) {
    if (heldFor >= option.threshold) {
      tier = option;
    }
  }
  return tier;
}

export const tierMp = (tier: DrillTier): number => CHARGE_PRICE.mp[tier.level - 1];

export const tierCooldown = (tier: DrillTier): number => CHARGE_PRICE.cooldown[tier.level - 1];

export const canPayTier = (tier: DrillTier): boolean => hero.mp >= tierMp(tier);

export function payableTier(profile: DrillProfile, heldFor: number): DrillTier | undefined {
  let tier: DrillTier | undefined;
  for (const option of profile.tiers) {
    if (heldFor >= option.threshold && canPayTier(option)) {
      tier = option;
    }
  }
  return tier;
}

function refuseCharge(h: Fighter, reason: "mp" | "ult"): void {
  deny(reason);
  cue(h.x, h.y - CHARGE_REFUSED_CUE_LIFT, reason === "mp" ? "noMp" : "notReady");
}

export function trackChargePress(h: Fighter, input: DrillInput): void {
  if (input.attack && input.attackHeld && !h.skillCast && h.stun === 0) {
    h.chargeHeldFor = 0;
  }
}

function releaseSkill(session: Session, cast: SkillCast): void {
  const { tier, x, y, face } = cast;
  const { tierDamage, tierReach } = session.modifiers;
  sfx.ultimate(tier.level);
  emitSkillEvent({ type: "ultimate", level: tier.level });
  const look = { sparks: sparkRamp(tier.color), heavy: true };
  const force = TIER_FORCE[tier.level];
  let landed = false;
  for (const enemy of [...game.enemies]) {
    const delta = enemy.x - x;
    const reach = tier.around ? Math.abs(delta) : delta * face;
    if (reach < -5 || reach > tier.reach * tierReach || Math.abs(enemy.y - y) > tier.height) {
      continue;
    }
    if (strikeEnemy(session.profile, enemy, tier.damage * tierDamage, x, "ultimate", true, false, false, look, force)) {
      landed = true;
    }
  }
  if (landed) {
    const { stop, shake: jolt } = TIER_IMPACT[tier.level];
    hitStop(stop);
    shake(jolt[0], jolt[1]);
  }
  session.profile.hooks?.released?.(cast);
}

function fadeCast(session: Session, dt: number): void {
  const cast = session.fadingCast;
  if (!cast) {
    return;
  }
  cast.age += dt;
  if (cast.age >= cast.tier.duration) {
    session.fadingCast = null;
  }
}

export function tickSkill(session: Session, input: DrillInput, dt: number): void {
  const h = session.fighter;
  fadeCast(session, dt);
  const cast = h.skillCast;
  if (cast) {
    const before = cast.age;
    cast.age += dt;
    if (before < cast.tier.intro) {
      cast.x = h.x;
      cast.y = h.y;
      if (cast.age >= cast.tier.intro) {
        releaseSkill(session, cast);
      }
    }
    if (cast.age >= cast.tier.intro + SKILL_CUT) {
      h.skillCast = null;
      session.fadingCast = cast;
      hero.inv = Math.max(hero.inv, SKILL_CUT_SHELTER);
    }
    return;
  }
  if (h.chargeHeldFor === null) {
    return;
  }
  if (input.attackHeld) {
    const before = chargedTier(session.profile, h.chargeHeldFor);
    h.chargeHeldFor += dt * session.modifiers.chargeRate;
    const reached = chargedTier(session.profile, h.chargeHeldFor);
    if (reached && reached !== before) {
      sfx.chargeStep(reached.level);
    }
    return;
  }
  const held = h.chargeHeldFor;
  h.chargeHeldFor = null;
  if (!chargedTier(session.profile, held)) {
    return;
  }
  if (h.chargeRecharge.remaining > 0) {
    refuseCharge(h, "ult");
    return;
  }
  const tier = payableTier(session.profile, held);
  if (!tier) {
    refuseCharge(h, "mp");
    return;
  }
  hero.mp -= tierMp(tier);
  startRecharge(h.chargeRecharge, withBuild("cooldown", tierCooldown(tier)));
  h.skillCast = { tier, age: 0, x: h.x, y: h.y, face: h.face };
  session.fadingCast = null;
  h.vx = 0;
  h.dashTime = 0;
  h.airDashActive = false;
  h.jumpBoost = false;
  h.swing = null;
  h.warp = null;
  h.guardAge = null;
  h.parryAge = null;
  h.enhancedGuard = 0;
  h.spellRelease = null;
}
