import type { StageDef } from "../../types/campaign";
import { hex } from "../../utils/color";
import { rung } from "../geometry";
import { orchardDevice } from "./device";
import { orchardField } from "./layout";

export const orchard: StageDef = {
  id: "orchard",
  name: "Bone Orchard",
  mapBlurb: "Someone planted a war here, and it grew.",
  era: "orchard",
  ladder: [
    ...rung(1, "rattlepup", "skullbat"),
    ...rung(2, "bonereaper", "ribcrow"),
    ...rung(3, "coffinback"),
    ...rung(4, "marrowmage"),
    ...rung(5, "graverider"),
    ...rung(6, "bonegardener"),
    ...rung(7, "titanhand"),
    ...rung(8, "charnelgiant"),
  ],
  boss: "marrowking",
  mini: {
    name: "Ossuary Hound",
    epithet: "It Never Stopped Guarding",
    base: "ossuaryhound",
    light: hex("#a8f0b0"),
    power: 1,
    adds: ["bonereaper", "skullbat"],
  },
  twist: {
    name: "Restless Dead",
    text: "Some of the slain stand up once more. Strike a grave bell to lay them down.",
    rises: 0.22,
    foeHp: 0.9,
  },
  areas: [orchardField],
  hazard: orchardDevice,
};
