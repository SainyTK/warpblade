import type { HeroSkin } from "../../../../types/character";
import { CERISE_SKIN } from "..";
import { rapierLook } from "../blade";
import { drawWardenArm } from "./briar";
import { WARDEN_COLORS, WARDEN_GLOW, WARDEN_RAMP, WARDEN_SPARKS } from "./colors";

/**
 * How Cerise looks as the Rose Warden: her own figure, hair and rapier in a crimson coat with a black plum lining and
 * gold trim, a crimson crystal in the guard, a briar vine on the sword arm, and everything she casts lit in crimson.
 */
export const WARDEN_SKIN: HeroSkin = {
  ...CERISE_SKIN,
  colors: WARDEN_COLORS,
  blade: rapierLook(["coat", "coatLight", "coatDark"]),
  parts: { ...CERISE_SKIN.parts, arm: drawWardenArm },
  ramp: WARDEN_RAMP,
  glow: WARDEN_GLOW,
  sparks: WARDEN_SPARKS,
};
