import { burstReady, form, kit } from "../../combat";
import { TOUCH_ACCENT } from "../../constants/touch";
import { hero } from "../../game/state";
import type { ButtonLook, TouchButtonSpec } from "../../types/touch";
import { buttonCost } from "../../utils/buttonCost";
import { hex } from "../../utils/color";

function ready(spec: TouchButtonSpec): boolean {
  if (spec.action === "burst") {
    return burstReady();
  }
  if (spec.action === "skill") {
    return hero.energy >= buttonCost(kit(), "skill") && hero.denied.energy <= 0;
  }
  if (spec.action === "core") {
    return hero.denied.core <= 0;
  }
  return true;
}

export function buttonLook(spec: TouchButtonSpec, pressed: boolean): ButtonLook {
  const accent = spec.action === "core" ? hex(form().look.accent) : TOUCH_ACCENT[spec.action];
  return { pressed, ready: ready(spec), lit: spec.action === "burst" && burstReady(), accent };
}
