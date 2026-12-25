import type { HeroModule } from "../../types/heroModule";
import { TWIN_BLADE } from "./base/kit";
import { ECLIPSE_DANCER } from "./eclipse/kit";
import { NIGHTSHADE } from "./nightshade/kit";

export const VESPER_MODULE: HeroModule = {
  kits: { base: TWIN_BLADE, eclipse: ECLIPSE_DANCER, nightshade: NIGHTSHADE },
};
