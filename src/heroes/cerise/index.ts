import type { HeroModule } from "../../types/heroModule";
import { PLAIN_KIT } from "../plainKit";
import { DUELIST } from "./base/kit";

export const CERISE_MODULE: HeroModule = {
  kits: { base: DUELIST, rosemaestra: PLAIN_KIT, champion: PLAIN_KIT },
};
