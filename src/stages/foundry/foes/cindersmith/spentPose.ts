import type { Enemy } from "../../../../types/enemy";
import { clamp, ease, lerp } from "../../../../utils/math";
import { SMITH_SPENT, SPENT_LOOK } from "./constants";
import type { Pt, SmithPose } from "./pose";

export const SPENT_POSE = {
  hand: [18, -20] as Pt,
  head: [30, -2] as Pt,
  crouch: 5,
  lean: 4,
  mouth: 0.1,
  mouthAt: [19, -56] as Pt,
  nearPauldron: [16, -54] as Pt,
  farPauldron: [-11, -55] as Pt,
  chest: [4, -37] as Pt,
} as const;

const mixPt = (a: Pt, b: Pt, u: number): Pt => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

export const spentFor = (e: Enemy): number => (e.phase >= 2 ? SMITH_SPENT.crackedDuration : SMITH_SPENT.duration);

export function spentShares(e: Enemy): { slump: number; rise: number } {
  const slump = ease.inOutQuad(clamp(e.st / SMITH_SPENT.slump));
  if (e.stun > 0) return { slump, rise: 0 };
  return { slump, rise: clamp((e.st - (spentFor(e) - SMITH_SPENT.heave)) / SMITH_SPENT.heave) };
}

export function spentPose(e: Enemy, p: SmithPose, time: number): SmithPose {
  const { slump, rise } = spentShares(e);
  const down = slump * (1 - ease.outQuad(rise));
  const bob = Math.sin(time * Math.PI * 2 * SPENT_LOOK.bob) * 0.5 * slump;
  return {
    ...p,
    hand: mixPt(p.hand, SPENT_POSE.hand, down),
    head: mixPt(p.head, SPENT_POSE.head, down),
    crouch: lerp(p.crouch, SPENT_POSE.crouch, down) + bob,
    lean: lerp(p.lean, SPENT_POSE.lean, down),
    bellows: rise > 0 ? (1 - Math.cos(rise * Math.PI * 4)) / 2 : lerp(p.bellows, 0, slump),
    mouth: lerp(p.mouth, SPENT_POSE.mouth, down),
    ember: rise > 0 ? rise : 1 - slump,
    seamHeat: rise > 0 ? rise : 1 - slump,
  };
}
