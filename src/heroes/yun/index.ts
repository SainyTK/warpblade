import type { HeroModule } from "../../types/heroModule";
import { SWORD_SAGE } from "./base/kit";
import { SWORD_IMMORTAL } from "./immortal/kit";
import { MIRROR_SAGE } from "./mirror/kit";

export const YUN_MODULE: HeroModule = {
  kits: { base: SWORD_SAGE, immortal: SWORD_IMMORTAL, mirror: MIRROR_SAGE },
};
