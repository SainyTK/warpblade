import { withBuild } from "../../game/skills/query";
import type { DrillMotion, Fighter, Side } from "../../types/drill";

export function dashReady(h: Fighter): boolean {
  return h.dashReadyIn === 0 && h.dashTime === 0 && h.wallLock === 0 && (h.grounded || h.airDashes > 0);
}

export function dash(h: Fighter, face: Side, motion: DrillMotion): void {
  h.swing = null;
  h.warp = null;
  h.parryAge = null;
  h.face = face;
  h.dashBuffer = 0;
  h.dashTime = motion.dashTime;
  h.dashReadyIn = motion.dashTime + withBuild("cooldown", motion.dashRecovery);
  h.airDashActive = !h.grounded;
  h.jumpBoost = false;
  if (h.airDashActive) {
    h.vy = 0;
    h.airDashes--;
    h.grace = 0;
  }
}
