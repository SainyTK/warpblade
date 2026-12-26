import type { StageFights } from "../../../types/bossFight";
import { COURT_LIGHT } from "../colors";
import { drownedqueen } from "./courtTide";
import { tidewarden } from "./pearlGate";

export const SUNKEN_FIGHTS: StageFights = {
  mini: { type: "tidewarden", script: tidewarden },
  boss: {
    type: "drownedqueen",
    profile: {
      epithet: "Last Crown of the Sunken Court",
      power: 1.15,
      light: COURT_LIGHT,
      adds: ["reefcutter", "choirjelly"],
      drivesPhase: true,
      script: drownedqueen,
    },
  },
};
