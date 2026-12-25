import type { Achievement } from "./achievement";
import type { HeroForms } from "./form";
import type { Stats } from "./stats";

/**
 * One hero as data: everything the menus and the stores read without running the hero's code. The code is its
 * `HeroModule`, registered in `src/heroes/index.ts` under the same id. This file and everything it imports stay free of
 * game state, so it may import constants, types and utils only.
 */
export interface CharacterDef {
  id: string;
  name: string;
  /** shown under the name on the hero screen */
  title: string;
  blurb: string;
  /** the Core in a few words, for the hero screen */
  core: string;
  /** how hard the hero is to play well, 1 to 3 */
  skill: 1 | 2 | 3;
  /** the hero's colour in the menus, a CSS colour */
  accent: string;
  /** coins to unlock the hero; 0 for a hero open from the start */
  price: number;
  base: Stats;
  forms: HeroForms;
  achievements: readonly Achievement[];
}
