import type { CharacterDef } from "../../types/character";
import { KAEL_FORMS } from "./forms";

export const KAEL: CharacterDef = {
  id: "kael",
  name: "Kael",
  title: "The warp knight",
  blurb: "He throws his crystal sword and becomes it, cutting through everything between.",
  core: "The sword is a place",
  skill: 2,
  accent: "#7fe3ff",
  price: 0,
  base: { ad: 10, hp: 100, energy: 100, crit: 0.06, move: 1.0 },
  forms: KAEL_FORMS,
  achievements: [],
};
