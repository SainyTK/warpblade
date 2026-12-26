import type { StageFights } from "../../../types/bossFight";
import { GRAVE_LIGHT } from "../colors";
import { boneFetcher } from "./boneFetcher";
import { boneHarvest } from "./boneHarvest";

export const ORCHARD_FIGHTS: StageFights = {
  mini: { type: "ossuaryhound", script: boneFetcher },
  boss: {
    type: "marrowking",
    profile: {
      epithet: "Crowned by His Own Dead",
      power: 1.1,
      light: GRAVE_LIGHT,
      adds: ["bonereaper", "skullbat"],
      drivesPhase: true,
      script: boneHarvest,
    },
  },
};
