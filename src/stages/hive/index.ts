import type { StageDef } from "../../types/campaign";
import { rung, supportRung } from "../geometry";
import { ROYAL_LIGHT } from "./colors";
import { hiveDevice } from "./device";
import { hiveField } from "./layout";

export const hive: StageDef = {
  id: "hive",
  name: "Amber Hive",
  mapBlurb: "Warm, golden, and humming with teeth.",
  era: "hive",
  ladder: [
    ...rung(1, "combgrub", "workerbee"),
    ...rung(2, "stingersoldier", "dronebomber"),
    ...rung(3, "waxguard"),
    ...rung(4, "honeyslinger"),
    ...rung(5, "mantisduelist"),
    ...supportRung(6, "pollenpriest"),
    ...rung(7, "hornetlancer"),
    ...rung(8, "beetlejugger"),
  ],
  boss: "hivemother",
  mini: {
    name: "Royal Guard",
    epithet: "Sworn to the Brood",
    base: "royalguard",
    light: ROYAL_LIGHT,
    power: 1,
    adds: ["stingersoldier", "workerbee"],
  },
  twist: {
    name: "The Swarm",
    text: "Far more foes, each one weaker. Strike a honeycomb to slow them in honey.",
    crowd: 1.55,
    foeHp: 0.7,
    foeDamage: 0.88,
  },
  areas: [hiveField],
  hazard: hiveDevice,
};
