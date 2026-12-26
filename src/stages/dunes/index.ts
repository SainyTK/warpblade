import type { StageDef } from "../../types/campaign";
import { hex } from "../../utils/color";
import { rung, supportRung } from "../geometry";
import { dunesDevice } from "./device";
import { dunesField } from "./layout";

export const dunes: StageDef = {
  id: "dunes",
  name: "Glass Dunes",
  mapBlurb: "Noon has not moved here for a hundred years.",
  era: "dunes",
  ladder: [
    ...rung(1, "scarabling", "sandgnat"),
    ...rung(2, "dunejackal", "glassvulture"),
    ...rung(3, "sandshade"),
    ...rung(4, "cactusidol"),
    ...supportRung(5, "sunpriest"),
    ...rung(6, "stinglancer"),
    ...rung(7, "mirageserpent"),
    ...rung(8, "sphinxgolem"),
  ],
  boss: "dunetyrant",
  mini: {
    name: "Scarab Vizier",
    epithet: "Voice of the Long Noon",
    base: "scarabvizier",
    light: hex("#ffd45a"),
    power: 1,
    adds: ["dunejackal", "glassvulture"],
  },
  twist: {
    name: "Long Noon",
    text: "Foes hit harder and fall sooner. Strike a sun mirror to sweep a beam.",
    foeDamage: 1.2,
    foeHp: 0.82,
  },
  areas: [dunesField],
  hazard: dunesDevice,
};
