import type { DrillInput, DrillProfile, Session } from "../../types/drill";
import { drillMotion } from "../constants";
import { tickSkill, trackChargePress } from "./chargedSkill";
import { withChargeRank } from "./chargeRank";
import { canInterrupt, fight } from "./combat";
import { ageDefenseCue, readGuard } from "./defense";
import { queueFollowUp, readWarp } from "./followUp";
import { move } from "./movement";
import { idleRecharge, tickRecharge } from "./recharge";
import { createSpellBook, readSpellBook, tickSpellBook, tickSpellRelease } from "./spellBook";
import { tickSpellStrikes } from "./spellStrike";
import { tickWarpStrike, warpLocksActions } from "./warpStrike";

export { canPayTier, chargedTier, payableTier, tierMp } from "./chargedSkill";
export { canInterrupt } from "./combat";
export { defend } from "./defense";
export { rechargeLeft } from "./recharge";
export { canPaySpell, hastenSpells, readySpell, spellReady, spellRecharge } from "./spellBook";

export function createSession(profile: DrillProfile, x: number, y: number): Session {
  const modifiers = withChargeRank(profile.modifiers());
  return {
    profile,
    motion: drillMotion(profile),
    modifiers,
    fighter: {
      x,
      y,
      vx: 0,
      vy: 0,
      face: 1,
      grounded: true,
      wall: 0,
      droppedPlatform: null,
      wallLock: 0,
      grace: 0,
      jumpBoost: false,
      airDashes: 1 + modifiers.airDashes,
      dashTime: 0,
      dashReadyIn: 0,
      airDashActive: false,
      airSlashes: 0,
      warpReadyIn: 0,
      warp: null,
      jumpBuffer: 0,
      dashBuffer: 0,
      attackBuffer: 0,
      swing: null,
      guardAge: null,
      parryAge: null,
      enhancedGuard: 0,
      spellRelease: null,
      chargeHeldFor: null,
      chargeRecharge: idleRecharge(),
      skillCast: null,
      spellBook: createSpellBook(profile),
      swordInfusion: null,
      stun: 0,
    },
    warpTrace: null,
    elementProjectiles: [],
    elementImpacts: [],
    releasedStrike: null,
    defenseCue: null,
    fadingCast: null,
  };
}

function buffer(window: number, pressed: boolean, remaining: number, dt: number): number {
  return pressed ? window : Math.max(0, remaining - dt);
}

export function ageDrillCues(session: Session, dt: number): void {
  const h = session.fighter;
  tickSpellBook(h.spellBook, dt);
  tickRecharge(h.chargeRecharge, dt);
  if (h.swordInfusion) {
    h.swordInfusion.age += dt;
  }
  ageDefenseCue(session, dt);
}

export function stepSession(session: Session, input: DrillInput, dt: number): void {
  const h = session.fighter;
  session.modifiers = withChargeRank(session.profile.modifiers());
  session.releasedStrike = null;
  ageDrillCues(session, dt);
  trackChargePress(h, input);
  tickSkill(session, input, dt);
  const casting = h.skillCast !== null;
  h.dashReadyIn = Math.max(0, h.dashReadyIn - dt);
  h.warpReadyIn = Math.max(0, h.warpReadyIn - dt);
  if (h.skillCast && h.skillCast.age < h.skillCast.tier.intro) {
    h.jumpBuffer = 0;
    h.dashBuffer = 0;
    h.attackBuffer = 0;
  } else {
    const locked = casting || h.spellRelease !== null || h.stun > 0 || warpLocksActions(h);
    h.dashBuffer = buffer(session.motion.buffer, input.dash, h.dashBuffer, h.swing || locked ? 0 : dt);
    const jumpWaits = locked || (h.swing !== null && h.grounded);
    h.jumpBuffer = buffer(session.motion.buffer, input.jump, h.jumpBuffer, jumpWaits ? 0 : dt);
    h.attackBuffer = buffer(session.motion.buffer, input.attack, h.attackBuffer, locked ? 0 : dt);
  }
  if (!casting) {
    queueFollowUp(session, input);
    if (!warpLocksActions(h)) {
      readSpellBook(session, input);
    }
    readWarp(session, input);
  }
  tickSpellRelease(h, input, dt);
  tickSpellStrikes(session, dt);
  tickWarpStrike(session, dt);
  const actionLocked = casting || warpLocksActions(h);
  const canCancel = !actionLocked && canInterrupt(session.profile, h.swing) && !h.swing?.followUp && !h.spellRelease;
  readGuard(h, input, canCancel, dt);
  const free = !actionLocked && h.guardAge === null && h.stun === 0 && !h.spellRelease;
  move(session, input, free && canCancel, dt);
  if (free) {
    fight(session, input.dir, dt);
  }
}
