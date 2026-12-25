import { RIFT_GATE } from "../../../constants/riftGate";
import type { Enemy } from "../../../types/enemy";
import type { SpriteImage } from "../../../types/sprite";
import { clamp, ease } from "../../../utils/math";
import { gateSprite } from "./gateSprite";

export function drawRiftGate(e: Enemy, t: number): SpriteImage {
  const raised = clamp(e.ay / RIFT_GATE.raiseSeconds);
  return gateSprite({
    rise: ease.outCubic(raised),
    open: clamp(raised * 2 - 1),
    heat: e.n,
    hurt: 1 - e.hp / e.max,
    topple: 0,
    t: t + e.seed,
  });
}
