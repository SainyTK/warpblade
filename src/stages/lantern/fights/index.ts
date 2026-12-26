import type { StageFights } from "../../../types/bossFight";
import { FOX_LIGHT } from "../colors";
import { drumoni } from "./drumTune";
import { ninetail } from "./nineTails";

export const LANTERN_FIGHTS: StageFights = {
  mini: { type: "drumoni", script: drumoni },
  boss: {
    type: "ninetail",
    profile: {
      epithet: "Hostess of the Endless Fair",
      power: 1.15,
      light: FOX_LIGHT,
      adds: ["kasaimp", "chochin"],
      drivesPhase: true,
      script: ninetail,
    },
  },
};
