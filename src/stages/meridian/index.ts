import type { StageDef } from "../../types/campaign";
import { hex } from "../../utils/color";
import { rung } from "../geometry";
import { meridianDevice } from "./device";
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
    ...rung(5, "arcdynamo"),
    ...rung(6, "pendulumknight"),
    ...rung(7, "gyrosaw"),
    ...rung(8, "steamtitan"),
  ],
  boss: "grandautomaton",
  mini: {
    name: "Clockwork Duelist",
    epithet: "Wound for One Last Dance",
    base: "clockduelist",
    light: hex("#ffc070"),
    power: 1,
    adds: ["windupsoldier", "tickfly"],
  },
  twist: { name: "Winding Up", text: "Foes speed up through every minute, then wind down.", quickens: 0.35 },
  areas: [meridianField],
  hazard: meridianDevice,
};
