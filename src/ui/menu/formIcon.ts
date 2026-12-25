import { FACE_PIXELS } from "../../constants/portrait";
import type { FormId } from "../../types/heroSheet";
import { hex } from "../../utils/color";
import { pixelIconUrl } from "../pixelIconUrl";
import { showPortrait } from "../portrait";
import { iconImage } from "../unlocks/unlockIcon";

const STAR_ROWS = ["...W...", "...A...", "W.AAA.W", ".AAWAA.", "W.AAA.W", "...A...", "...W..."];

export function formIcon(hero: string, form: FormId): HTMLImageElement {
  const img = iconImage("");
  showPortrait(img, hero, form, "face", FACE_PIXELS);
  return img;
}

export const ascensionIcon = (accent: string): HTMLImageElement =>
  iconImage(pixelIconUrl(`ascension:${accent}`, STAR_ROWS, { W: 0xffffff, A: hex(accent) }));
