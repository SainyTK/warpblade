import type { HeroModule } from "../../types/heroModule";
import { QUICKDRAW } from "./base/kit";
import { PETALBLADE } from "./petalblade/kit";

export const SAYA_MODULE: HeroModule = {
  kits: { base: QUICKDRAW, petalblade: PETALBLADE, ronin: QUICKDRAW },
};
