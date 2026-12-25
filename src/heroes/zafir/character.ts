import type { CharacterDef } from "../../types/character";
import { ZAFIR_FORMS } from "./forms";

export const ZAFIR: CharacterDef = {
  id: "zafir",
  name: "Zafir",
  title: "The dervish",
  blurb: "He never stops turning. The more he changes direction, the harder he hits.",
  core: "Never stop moving",
  skill: 2,
  accent: "#ffc060",
  price: 1350,
  base: { ad: 10, hp: 95, energy: 100, crit: 0.07, move: 1.12 },
  forms: ZAFIR_FORMS,
  achievements: [],
};
