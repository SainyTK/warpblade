import type { CharacterDef } from "../../types/character";
import { CERISE_FORMS } from "./forms";

export const CERISE: CharacterDef = {
  id: "cerise",
  name: "Cerise",
  title: "The duelist",
  blurb: "Thrusts on the beat. Good timing makes her faster and longer; mashing makes her clumsy.",
  core: "Keep the beat",
  skill: 3,
  accent: "#ff8fb0",
  price: 0,
  base: { ad: 12.5, hp: 120, energy: 100, crit: 0.1, move: 1.04 },
  forms: CERISE_FORMS,
  achievements: [],
};
