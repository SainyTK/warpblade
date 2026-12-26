import type { StageDef } from "../../types/campaign";
import { hex } from "../../utils/color";
import { rung, supportRung } from "../geometry";
import { craterDevice } from "./device";
import { craterField } from "./layout";

export const crater: StageDef = {
  id: "crater",
  name: "Starfall Crater",
  mapBlurb: "The sky broke here, and something climbed out.",
  era: "crater",
  ladder: [
    ...rung(1, "starblob", "meteormite"),
    ...rung(2, "crystalcrab", "cometwisp"),
    ...rung(3, "gravitymonk"),
    ...rung(4, "moonhopper"),
    ...rung(5, "nebulasquid"),
    ...rung(6, "starreader"),
    ...supportRung(7, "orbitsentinel"),
    ...rung(8, "meteorgolem"),
  ],
  boss: "stareater",
  mini: {
    name: "Comet Knight",
    epithet: "First Spark of the Fall",
    base: "cometknight",
    light: hex("#b090ff"),
    power: 1,
    hp: 0.74,
    adds: ["crystalcrab", "cometwisp"],
  },
  twist: {
    name: "Thin Air",
    text: "Everyone jumps higher and flies farther. Strike a fallen star to send it at them.",
    heroGravity: 0.8,
    throws: 1.45,
  },
  areas: [craterField],
  hazard: craterDevice,
};
