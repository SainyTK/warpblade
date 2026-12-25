import type { CharacterDef } from "../../types/character";
import { ALDRIC_FORMS } from "./forms";

export const ALDRIC: CharacterDef = {
  id: "aldric",
  name: "Aldric",
  title: "The shield knight",
  blurb: "He stops the blow, keeps its force, and gives it back in one smash.",
  core: "Give it back",
  skill: 1,
  accent: "#ffd76a",
  price: 300,
  base: { ad: 10, hp: 130, energy: 100, crit: 0.04, move: 0.92 },
  forms: ALDRIC_FORMS,
  achievements: [],
};
