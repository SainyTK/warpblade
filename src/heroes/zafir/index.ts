import type { HeroModule } from "../../types/heroModule";
import { DERVISH } from "./base/kit";
import { MIRAGE_DANCER } from "./mirage/kit";
import { SANDCALLER } from "./sandcaller/kit";

export const ZAFIR_MODULE: HeroModule = {
  kits: { base: DERVISH, sandcaller: SANDCALLER, mirage: MIRAGE_DANCER },
};
