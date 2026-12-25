import { ATTACK, BURST, coreArt, DODGE, HEAVY, JUMP, SKILL } from "../../../constants/buttonArt";
import type { Color } from "../../../types/color";
import type { SpriteImage } from "../../../types/sprite";
import type { IconArt, TouchButtonAction } from "../../../types/touch";
import { iconFrom } from "./iconArt";

export { stickIcon } from "./stickIcons";

const ICONS: Readonly<Record<Exclude<TouchButtonAction, "core">, IconArt>> = {
  light: ATTACK,
  heavy: HEAVY,
  evade: DODGE,
  jump: JUMP,
  skill: SKILL,
  burst: BURST,
};

export function touchIcon(action: TouchButtonAction, accent: Color): SpriteImage {
  if (action === "core") {
    return iconFrom(`core:${accent}`, coreArt(accent));
  }
  return iconFrom(action, ICONS[action]);
}
