import type { CharacterDef } from "../../types/character";
import { BRYNN_FORMS } from "./forms";

export const BRYNN: CharacterDef = {
  id: "brynn",
  name: "Brynn",
  title: "The heavy blade",
  blurb: "She plants her feet, takes the hit, and swings a sword as big as she is.",
  core: "Charge through it",
  skill: 2,
  accent: "#ff9a5a",
  price: 1000,
  base: { ad: 10, hp: 125, energy: 100, crit: 0.05, move: 0.9 },
  forms: BRYNN_FORMS,
  achievements: [],
};
