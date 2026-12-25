import { deny } from "../../game/hero/deny";
import type { Direction, DrillInput, FollowUp, Session } from "../../types/drill";
import { DASH_PATIENCE } from "../constants";
import { dash, dashReady } from "./dash";
import { startWarpStrike, warpLocksActions } from "./warpStrike";

const strikeFarOff = ({ profile, fighter: { swing } }: Session): boolean =>
  swing !== null && profile.strikes[swing.kind].hit - swing.age > DASH_PATIENCE;

export function queueFollowUp(session: Session, input: DrillInput): void {
  const h = session.fighter;
  const swing = h.swing;
  if (!swing || swing.followUp) {
    return;
  }
  const groundSlash = h.grounded && swing.kind !== "air";
  if (groundSlash && input.guard) {
    swing.followUp = "enhancedParry";
    return;
  }
  if (h.dashBuffer > 0 && dashReady(h)) {
    if (strikeFarOff(session)) {
      executeFollowUp(session, "dash", input.dir);
    } else {
      swing.followUp = "dash";
    }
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
  if (kind === "dash" && !dashReady(h)) {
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
