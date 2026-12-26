import { bothSides, heroSpot, spot } from "../../game/bossFight/aims";
import type { BossScript, StageFights } from "../../types/bossFight";
import { hex } from "../../utils/color";

const ossuaryhound: BossScript = {
  every: [6.5, 5],
  matter: "rift",
  roar: "wind",
  hit: 16,
  beats: () => [{ wind: 0.9, hold: 0.25, poses: ["wind", "swipe"], aim: () => ({ zones: [spot(heroSpot(30), 30)] }) }],
};

const marrowking: BossScript = {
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

export const ORCHARD_FIGHTS: StageFights = {
  mini: { type: "ossuaryhound", script: ossuaryhound },
  boss: {
    type: "marrowking",
    profile: {
      epithet: "Crowned by His Own Dead",
      power: 1.15,
      light: hex("#a8f0b0"),
      adds: ["bonereaper", "skullbat"],
      drivesPhase: true,
      script: marrowking,
    },
  },
};
