import type { StageDef } from "../../types/campaign";
import { hex } from "../../utils/color";
import { rung } from "../geometry";
import { mirrormereDevice } from "./device";
import { mirrormereField } from "./layout";

export const mirrormere: StageDef = {
  id: "mirrormere",
  name: "Mirrormere",
  mapBlurb: "The lake remembers everyone who looked in.",
  era: "mirrormere",
  ladder: [
    ...rung(1, "dropling", "glassbutterfly"),
    ...rung(2, "rippleblade", "heronshade"),
    ...rung(3, "mirrorbearer"),
    ...rung(4, "lotuswitch"),
    ...rung(5, "swanlancer"),
    ...rung(6, "vainprince"),
    ...rung(7, "prismdragonfly"),
    ...rung(8, "lakegiant"),
  ],
  boss: "mirrorqueen",
  mini: {
    name: "Glass Twin",
    epithet: "She Practised Being You",
    base: "glasstwin",
    light: hex("#c0e4ff"),
    power: 1,
    hp: 0.72,
    adds: ["rippleblade", "glassbutterfly"],
  },
  twist: {
    name: "Two of Each",
    text: "Elites always come in pairs. Strike a mirror to throw their shots back.",
    elitePairs: true,
  },
  areas: [mirrormereField],
  hazard: mirrormereDevice,
};
