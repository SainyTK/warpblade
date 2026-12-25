import type { CharacterDef } from "../../types/character";
import { YUN_FORMS } from "./forms";

export const YUN: CharacterDef = {
  id: "yun",
  name: "Yun",
  title: "The sword sage",
  blurb: "Four swords that fly where he sends them and return when he calls.",
  core: "Place, then recall",
  skill: 2,
  accent: "#8ff0c8",
  price: 750,
  base: { ad: 10, hp: 94, energy: 100, crit: 0.07, move: 1.0 },
  forms: YUN_FORMS,
  achievements: [],
};
