import type { HeroModule } from "../../types/heroModule";
import { PLAIN_KIT } from "../plainKit";
import { TWIN_BLADE } from "./base/kit";

export const VESPER_MODULE: HeroModule = {
  kits: { base: TWIN_BLADE, eclipse: PLAIN_KIT, nightshade: PLAIN_KIT },
};
