import type { StageDef } from "../../types/campaign";
import { rung } from "../geometry";
import { theatreDevice } from "./device";
import { LIGHTS } from "./inks";
import { theatreField } from "./layout";

export const theatre: StageDef = {
  id: "theatre",
  name: "Hollow Theatre",
  mapBlurb: "The curtain rose, and nobody was allowed to leave.",
  era: "theatre",
  ladder: [
    ...rung(1, "stringling", "paperbat"),
    ...rung(2, "harlequin", "curtainghost"),
    ...rung(3, "tingrenadier"),
    ...rung(4, "jackbox"),
    ...rung(5, "phantomviolinist"),
    ...rung(6, "strongman"),
    ...rung(7, "trapezetwin"),
    ...rung(8, "stagebeast"),
  ],
  boss: "stringmaster",
  mini: {
    name: "Masked Tenor",
    epithet: "He Holds the Last Note",
    base: "maskedtenor",
    light: LIGHTS.tenor,
    power: 1,
    hp: 0.65,
    adds: ["harlequin", "paperbat"],
  },
  twist: {
    name: "Full House",
    text: "Three times the elites, and more gold. Strike a spotlight, then fight in its light.",
    eliteEvery: 6,
    coins: 1.3,
  },
  areas: [theatreField],
  hazard: theatreDevice,
};
