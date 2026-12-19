import { game } from "../../../../game/state";
import type { Color } from "../../../../types/color";
import type { Enemy } from "../../../../types/enemy";
import { clamp } from "../../../../utils/math";
import { waveScale } from "../../../../utils/progression";
import { FORGE } from "../../colors";
import { SMITH_TIMES } from "./behavior";
import { WARM_LOOK } from "./constants";
import { spentTint } from "./spent";

function warmTint(e: Enemy): { color: Color; amount: number } {
  const k = clamp(e.st / (SMITH_TIMES.warm * waveScale(game.wave).windup));
  const pulse = 0.5 + 0.5 * Math.sin(e.st * WARM_LOOK.pulse);
  return { color: FORGE.molten[4], amount: k * (WARM_LOOK.base + WARM_LOOK.swing * pulse) };
}

export const smithTint = (e: Enemy): { color: Color; amount: number } | null =>
  e.state === "wind" ? warmTint(e) : spentTint(e);
