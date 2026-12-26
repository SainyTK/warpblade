import { bothSides, heroSpot, spot } from "../../game/bossFight/aims";
import type { BossScript, StageFights } from "../../types/bossFight";
import { hex } from "../../utils/color";

const drumoni: BossScript = {
  every: [6.5, 5],
  matter: "rift",
  roar: "wind",
  hit: 16,
  beats: () => [{ wind: 0.9, hold: 0.25, poses: ["wind", "swipe"], aim: () => ({ zones: [spot(heroSpot(30), 30)] }) }],
};

const ninetail: BossScript = {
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

export const LANTERN_FIGHTS: StageFights = {
  mini: { type: "drumoni", script: drumoni },
  boss: {
    type: "ninetail",
    profile: {
      epithet: "Hostess of the Endless Fair",
      power: 1.15,
      light: hex("#ff9a4a"),
      adds: ["kasaimp", "chochin"],
      drivesPhase: true,
      script: ninetail,
    },
  },
};
