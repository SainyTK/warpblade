import { deny } from "../../game/hero/deny";
import type { Direction, DrillInput, Fighter, FollowUp, Session } from "../../types/drill";
import { canDash, dash } from "./dash";
import { startWarpStrike, warpLocksActions } from "./warpStrike";

export function queueFollowUp(h: Fighter, input: DrillInput): void {
  const swing = h.swing;
  if (!swing || swing.followUp) {
    return;
  }
  const groundSlash = h.grounded && swing.kind !== "air";
  if (groundSlash && input.guard) {
    swing.followUp = "enhancedParry";
    return;
  }
  if (input.dash && h.dashReadyIn === 0 && canDash(h)) {
    swing.followUp = "dash";
  }
}

export function readWarp(session: Session, input: DrillInput): void {
  const h = session.fighter;
  if (!input.warp || h.stun > 0 || warpLocksActions(h)) {
    return;
  }
  if (h.warpReadyIn > 0) {
    deny("warp");
    return;
  }
  if (h.swing) {
    h.swing.followUp = "warp";
    return;
  }
  h.spellRelease = null;
  startWarpStrike(session);
}

export function executeFollowUp(session: Session, kind: FollowUp, dir: Direction): boolean {
  const h = session.fighter;
  if (kind === "dash" && !(h.dashReadyIn === 0 && canDash(h))) {
    if (h.swing) {
      h.swing.followUp = null;
    }
    return false;
  }
  h.swing = null;
  h.attackBuffer = 0;
  h.dashBuffer = 0;
  if (kind === "warp") {
    startWarpStrike(session);
    return true;
  }
  if (kind === "dash") {
    dash(h, dir || h.face, session.motion);
    return true;
  }
  if (!h.grounded) {
    return true;
  }
  h.vx = 0;
  h.enhancedGuard = session.profile.enhancedParry;
  h.guardAge = 0;
  return true;
}
