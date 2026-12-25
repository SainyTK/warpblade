import type { HeroModule } from "../../types/heroModule";
import { HEAVY_BLADE } from "./base/kit";
import { BLOOD_BERSERKER } from "./berserker/kit";
import { EARTHSHAKER } from "./earthshaker/kit";

export const BRYNN_MODULE: HeroModule = {
  kits: { base: HEAVY_BLADE, earthshaker: EARTHSHAKER, berserker: BLOOD_BERSERKER },
};
