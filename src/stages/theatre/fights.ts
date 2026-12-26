import { bothSides, heroSpot, spot } from "../../game/bossFight/aims";
import type { BossScript, StageFights } from "../../types/bossFight";
import { hex } from "../../utils/color";

const maskedtenor: BossScript = {
  every: [6.5, 5],
  matter: "rift",
  roar: "wind",
  hit: 16,
  beats: () => [{ wind: 0.9, hold: 0.25, poses: ["wind", "swipe"], aim: () => ({ zones: [spot(heroSpot(30), 30)] }) }],
};

const stringmaster: BossScript = {
  every: [7, 5.5],
  matter: "rift",
  roar: "wind",
  hit: 18,
  beats: () => [
    {
      wind: 1,
      hold: 0.25,
      poses: ["wind", "swipe"],
      aim: (e) => ({ zones: bothSides(e.x, { near: 40, far: 150, shape: "low" }) }),
    },
  ],
};

export const THEATRE_FIGHTS: StageFights = {
  mini: { type: "maskedtenor", script: maskedtenor },
  boss: {
    type: "stringmaster",
    profile: {
      epithet: "Every String Leads Here",
      power: 1.15,
      light: hex("#e8708a"),
      adds: ["harlequin", "paperbat"],
      drivesPhase: true,
      script: stringmaster,
    },
  },
};
