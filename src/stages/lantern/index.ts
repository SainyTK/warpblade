import type { StageDef } from "../../types/campaign";
import { hex } from "../../utils/color";
import { rung, supportRung } from "../geometry";
import { lanternDevice } from "./device";
import { lanternField } from "./layout";

export const lantern: StageDef = {
  id: "lantern",
  name: "Lantern Market",
  mapBlurb: "A night fair that never packs up.",
  era: "lantern",
  ladder: [
    ...rung(1, "paperling", "wickmoth"),
    ...rung(2, "kasaimp", "chochin"),
    ...rung(3, "bellydrummer"),
    ...rung(4, "foxdancer"),
    ...supportRung(5, "maskvendor"),
    ...rung(6, "stiltreveler"),
    ...rung(7, "koistreamer"),
    ...rung(8, "lionparade"),
  ],
  boss: "ninetail",
  mini: {
    name: "Drum Oni",
    epithet: "Thunder of the Night Fair",
    base: "drumoni",
    light: hex("#ff9a4a"),
    power: 1,
    hp: 0.66,
    adds: ["kasaimp", "chochin"],
  },
  twist: {
    name: "Festival Night",
    text: "More foes, and they drop far more gold. Strike a firework rack to fire it at them.",
    crowd: 1.2,
    coins: 1.5,
  },
  areas: [lanternField],
  hazard: lanternDevice,
};
