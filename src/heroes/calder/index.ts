import type { HeroModule } from "../../types/heroModule";
import { PLAIN_KIT } from "../plainKit";
import { TRIGGER_BLADE } from "./base/kit";

export const CALDER_MODULE: HeroModule = {
  kits: { base: TRIGGER_BLADE, siege: PLAIN_KIT, deadeye: PLAIN_KIT },
};
