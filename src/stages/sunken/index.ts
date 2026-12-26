import type { StageDef } from "../../types/campaign";
import { hex } from "../../utils/color";
import { rung, supportRung } from "../geometry";
import { sunkenDevice } from "./device";
import { sunkenField } from "./layout";

export const sunken: StageDef = {
  id: "sunken",
  name: "Sunken Court",
  mapBlurb: "A throne city asleep under the sea.",
  era: "sunken",
  ladder: [
    ...rung(1, "bellshrimp", "lanternfry"),
    ...rung(2, "reefcutter", "choirjelly"),
    ...rung(3, "pearlguard"),
    ...rung(4, "inkmonk"),
    ...rung(5, "spineroller"),
    ...supportRung(6, "tidesinger"),
    ...rung(7, "eellancer"),
    ...rung(8, "anchorhulk"),
  ],
  boss: "drownedqueen",
  mini: {
    name: "Tide Warden",
    epithet: "Keeper of the Pearl Gate",
    base: "tidewarden",
    light: hex("#e8c8ff"),
    power: 1,
    hp: 0.66,
    adds: ["reefcutter", "choirjelly"],
  },
  twist: {
    name: "Deep Water",
    text: "Jumps float, and so does everything thrown. Strike a bell to send out a tide.",
    heroGravity: 0.72,
    throws: 1.25,
  },
  areas: [sunkenField],
  hazard: sunkenDevice,
};
