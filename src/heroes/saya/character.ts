import type { CharacterDef } from "../../types/character";
import { SAYA_FORMS } from "./forms";

export const SAYA: CharacterDef = {
  id: "saya",
  name: "Saya",
  title: "The quickdraw",
  blurb: "She waits, and then it is over. One perfect draw is worth a hundred cuts.",
  core: "One perfect draw",
  skill: 3,
  accent: "#9fb4ff",
  price: 550,
  base: { ad: 10, hp: 92, energy: 100, crit: 0.1, move: 1.0 },
  forms: SAYA_FORMS,
  achievements: [],
};
