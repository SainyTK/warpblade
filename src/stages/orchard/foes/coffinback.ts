import { type Call, callFoes, paintedFoe } from "../../../game/enemies/moveset";
import { GRAVE_LIGHT } from "../colors";
import { onLastBreath } from "./lastBreath";

const TENANT: Call = { type: "skullbat", count: 1, spread: 0, most: 5 };

export const coffinback = paintedFoe({
  body: { half: 11, tall: 34 },
  role: "guard",
  light: GRAVE_LIGHT,
  gait: { style: "march", speed: 24, keep: 32 },
  guards: true,
  attacks: [
    {
      id: "shovel",
      color: "gold",
      reach: [0, 46],
      wind: 0.62,
      lasts: 0.4,
      rest: 0.85,
      cool: [1.2, 2],
      lean: -8,
      pushes: [{ from: 0, to: 0.1, vx: 140 }],
      strikes: [{ from: 0.03, to: 0.18, box: [2, -28, 31, 0], hit: 15 }],
    },
    {
      id: "ram",
      color: "red",
      reach: [50, 116],
      weight: 0.8,
      wind: 0.78,
      lasts: 0.62,
      rest: 1.3,
      cool: [2.2, 3.2],
      lean: -18,
      pushes: [{ from: 0, to: 0.48, vx: 225 }],
      strikes: [{ from: 0, to: 0.48, box: [0, -32, 17, 0], hit: 17 }],
    },
  ],
  always: (e) => onLastBreath(e, (fallen) => callFoes(fallen, TENANT)),
});
