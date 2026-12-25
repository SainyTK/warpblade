import type { HeroModule } from "../../types/heroModule";
import { TRIGGER_BLADE } from "./base/kit";
import { DEADEYE } from "./deadeye/kit";
import { SIEGE_GUNNER } from "./siege/kit";

export const CALDER_MODULE: HeroModule = {
  kits: { base: TRIGGER_BLADE, siege: SIEGE_GUNNER, deadeye: DEADEYE },
};
