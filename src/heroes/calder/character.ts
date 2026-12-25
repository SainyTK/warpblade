import type { CharacterDef } from "../../types/character";
import { CALDER_FORMS } from "./forms";

export const CALDER: CharacterDef = {
  id: "calder",
  name: "Calder",
  title: "The trigger blade",
  blurb: "Six rounds and a blade. Pull the trigger as the cut lands and it blows the guard open.",
  core: "Count your shots",
  skill: 3,
  accent: "#ffb43c",
  price: 1800,
  base: { ad: 10, hp: 98, energy: 100, crit: 0.08, move: 0.98 },
  forms: CALDER_FORMS,
  achievements: [],
};
