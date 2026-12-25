import type { Achievement } from "./achievement";
import type { HeroForms } from "./form";
import type { Stats } from "./stats";

export interface CharacterDef {
  id: string;
  name: string;
  /** shown under the name on the hero screen */
  title: string;
  blurb: string;
  core: string;
  skill: 1 | 2 | 3;
  accent: string;
  price: number;
  base: Stats;
  forms: HeroForms;
  achievements: readonly Achievement[];
}
