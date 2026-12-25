import type { HeroKits } from "./form";

/** one hero's code, registered in `src/heroes/index.ts`: a kit for the base class and for each advanced class */
export interface HeroModule {
  kits: HeroKits;
}
