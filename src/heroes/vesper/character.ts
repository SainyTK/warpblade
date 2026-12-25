import type { CharacterDef } from "../../types/character";
import { VESPER_FORMS } from "./forms";

export const VESPER: CharacterDef = {
  id: "vesper",
  name: "Vesper",
  title: "The twin blade",
  blurb: "A long dark blade and a short bright one. Weave them, and never lean on either.",
  core: "Balance both blades",
  skill: 2,
  accent: "#c8a8ff",
  price: 400,
  base: { ad: 10, hp: 96, energy: 100, crit: 0.08, move: 1.06 },
  forms: VESPER_FORMS,
  achievements: [],
};
