import type { HeroModule } from "../../types/heroModule";
import { PLAIN_KIT } from "../plainKit";
import { TRIGGER_BLADE } from "./base/kit";
import { SIEGE_GUNNER } from "./siege/kit";

export const CALDER_MODULE: HeroModule = {
  kits: { base: TRIGGER_BLADE, siege: SIEGE_GUNNER, deadeye: PLAIN_KIT },
};
