import type { StageDef } from "../../types/campaign";
import { rung } from "../geometry";
import { breach } from "./breach";
import { depths } from "./depths";
import { lastWatch } from "./last-watch";
import { threshold } from "./threshold";

export const citadel: StageDef = {
  id: "citadel",
  name: "Abyss Citadel",
  mapBlurb: "Every rift leads here.",
  era: "abyss",
  ladder: [
    ...rung(1, "umbramite", "riftmote"),
    ...rung(2, "stalker", "eye"),
    ...rung(3, "hollowsquire"),
    ...rung(4, "riftray"),
    ...rung(5, "eclipseknight"),
    ...rung(6, "duskseraph"),
    ...rung(7, "voidbehemoth"),
    ...rung(8, "voidheadsman"),
  ],
  boss: "sovereign",
  mini: {
    name: "Void Reaver",
    epithet: "First Hound of the Abyss",
    base: "stalker",
    light: 0xd060ff,
    power: 1,
    adds: ["stalker", "eye"],
  },
  twist: { name: "Black Sun", text: "Foes move faster and hit harder.", foePace: 1.45, foeDamage: 1.15 },
  areas: [threshold, breach, depths, lastWatch],
};
