import type { HeroModule } from "../../types/heroModule";
import { PLAIN_KIT } from "../plainKit";
import { TWIN_BLADE } from "./base/kit";
import { ECLIPSE_DANCER } from "./eclipse/kit";

export const VESPER_MODULE: HeroModule = {
  kits: { base: TWIN_BLADE, eclipse: ECLIPSE_DANCER, nightshade: PLAIN_KIT },
};
