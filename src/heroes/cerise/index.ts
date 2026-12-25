import type { HeroModule } from "../../types/heroModule";
import { DUELIST } from "./base/kit";
import { CRIMSON_CHAMPION } from "./champion/kit";
import { ROSE_MAESTRA } from "./rosemaestra/kit";

export const CERISE_MODULE: HeroModule = {
  kits: { base: DUELIST, rosemaestra: ROSE_MAESTRA, champion: CRIMSON_CHAMPION },
};
