import type { HeroModule } from "../../types/heroModule";
import { WARP_KNIGHT } from "./base/kit";
import { PRISM_KNIGHT } from "./prism/kit";
import { RIFT_DANCER } from "./riftdancer/kit";

export const KAEL_MODULE: HeroModule = {
  kits: { base: WARP_KNIGHT, riftdancer: RIFT_DANCER, prism: PRISM_KNIGHT },
};
