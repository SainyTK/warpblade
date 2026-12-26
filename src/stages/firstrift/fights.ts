import { bothSides, heroSpot, spot } from "../../game/bossFight/aims";
import type { BossScript, StageFights } from "../../types/bossFight";
import { hex } from "../../utils/color";

const oathlessshade: BossScript = {
  every: [6.5, 5],
  matter: "rift",
  roar: "wind",
  hit: 16,
  beats: () => [{ wind: 0.9, hold: 0.25, poses: ["wind", "swipe"], aim: () => ({ zones: [spot(heroSpot(30), 30)] }) }],
};

const firstknight: BossScript = {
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

export const FIRSTRIFT_FIGHTS: StageFights = {
  mini: { type: "oathlessshade", script: oathlessshade },
  boss: {
    type: "firstknight",
    profile: {
      epithet: "He Threw the Sword and Never Came Back",
      power: 1.15,
      light: hex("#9fd8ff"),
      adds: ["fallenknight", "swordwisp"],
      drivesPhase: true,
      script: firstknight,
    },
  },
};
