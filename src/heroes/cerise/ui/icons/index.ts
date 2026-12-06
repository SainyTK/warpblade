import type { SpriteCanvas } from "../../../../engine/sprite";
import { CERISE_EVOLVED_ICONS } from "./evolved";
import { CERISE_JOB_ICONS } from "./job";
import { CERISE_BASE_ICONS } from "./skills";

/** Cerise's skill icons, their evolved forms (`<id>_evo`), her own damage sources and her jobs */
export const CERISE_SKILL_ICONS: Record<string, (s: SpriteCanvas) => void> = {
  ...CERISE_BASE_ICONS,
  ...CERISE_EVOLVED_ICONS,
  ...CERISE_JOB_ICONS,
};
