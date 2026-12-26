import type { StageDef } from "../../types/campaign";
import { rung, supportRung } from "../geometry";
import { meridianDevice } from "./device";
import { LIGHTS } from "./inks";
import { meridianField } from "./layout";

export const meridian: StageDef = {
  id: "meridian",
  name: "Brass Meridian",
  mapBlurb: "A city wound up long ago, still ticking.",
  era: "meridian",
  ladder: [
    ...rung(1, "coglet", "tickfly"),
    ...rung(2, "windupsoldier", "brassowl"),
    ...rung(3, "springjack"),
    ...rung(4, "boilerguard"),
    ...supportRung(5, "arcdynamo"),
    ...rung(6, "pendulumknight"),
    ...rung(7, "gyrosaw"),
    ...rung(8, "steamtitan"),
  ],
  boss: "grandautomaton",
  mini: {
    name: "Clockwork Duelist",
    epithet: "Wound for One Last Dance",
    base: "clockduelist",
    light: LIGHTS.moon,
    power: 1,
    hp: 0.85,
    adds: ["windupsoldier", "tickfly"],
  },
  twist: {
    name: "Winding Up",
    text: "Foes speed up through every minute. Strike a clock at twelve to slow them.",
    quickens: 0.3,
  },
  areas: [meridianField],
  hazard: meridianDevice,
};
