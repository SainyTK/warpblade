import { XP_ORB, XP_ORB_BRIGHT } from "../constants/effectColors";
import { XP_GLOW as X } from "../constants/palette";
import { LYING_PICKUP_LIFT, XP_ORB_PIXELS } from "../constants/pickupPixels";
import { glow, hairline, place } from "../engine/frame";
import { stampArt } from "../game/effects/fine";
import { game } from "../game/state";

const TAIL = { from: 120, seconds: 0.045 } as const;

export function drawXpOrbs(): void {
  place();
  for (const o of game.xpOrbs) {
    const y = o.y - LYING_PICKUP_LIFT;
    const bright = Math.sin(game.t * 9 + o.x * 0.5) > 0;
    if (Math.hypot(o.vx, o.vy) > TAIL.from)
      hairline(o.x - o.vx * TAIL.seconds, y - o.vy * TAIL.seconds, o.x, y, X[3], (u) => u);
    stampArt(bright ? "xp_orb_lit" : "xp_orb", XP_ORB_PIXELS, o.x, y, bright ? XP_ORB_BRIGHT : XP_ORB);
    glow(o.x, y, 6, X[3], bright ? 0.4 : 0.25);
  }
}
