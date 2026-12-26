import type { StageDef } from "../../types/campaign";
import { rung, supportRung } from "../geometry";
import { SHADE_LIGHT } from "./colors";
import { firstriftDevice } from "./device";
import { firstriftField } from "./layout";

export const firstrift: StageDef = {
  id: "firstrift",
  name: "The First Rift",
  mapBlurb: "Where the first sword was thrown.",
  era: "firstrift",
  ladder: [
    ...rung(1, "oathshard", "swordwisp"),
    ...rung(2, "fallenknight", "riftraven"),
    ...rung(3, "warparcher"),
    ...rung(4, "crystalwidow"),
    ...supportRung(5, "bannerbearer"),
    ...rung(6, "warpdancer"),
    ...rung(7, "crystaldrake"),
    ...rung(8, "oathgolem"),
  ],
  boss: "firstknight",
  mini: {
    name: "Oathless Shade",
    epithet: "What the Rift Kept of Him",
    base: "oathlessshade",
    light: SHADE_LIGHT,
    power: 1,
    hp: 0.85,
    adds: ["fallenknight", "swordwisp"],
  },
  twist: {
    name: "No Quarter",
    text: "Faster foes, and no hearts. Strike a planted sword to send it through them.",
    foePace: 1.16,
    heartChance: 0,
  },
  areas: [firstriftField],
  hazard: firstriftDevice,
};
