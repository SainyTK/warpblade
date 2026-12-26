import type { StageFights } from "../../../types/bossFight";
import { NOON } from "../colors";
import { sunRoller } from "./sunRoller";
import { vaultingWorm } from "./vaultingWorm";

export const DUNES_FIGHTS: StageFights = {
  mini: { type: "scarabvizier", script: sunRoller },
  boss: {
    type: "dunetyrant",
    profile: {
      epithet: "Hunger Under the Sand",
      power: 1.1,
      light: NOON,
      adds: ["dunejackal", "glassvulture"],
      drivesPhase: true,
      script: vaultingWorm,
    },
  },
};
