import { floorBlast, paintedFoe } from "../../../game/enemies/moveset";
import type { FloorBlast } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { SPINE } from "../colors";
import { onFall } from "./lastWord";

const LEFT_BEHIND: FloorBlast = { half: 20, tall: 34, warn: 0.9, live: 0.18, hit: 8, ramp: SPINE };

export const spineroller = paintedFoe({
  body: { half: 11, tall: 21 },
  role: "fighter",
  light: hex("#ff6a7a"),
  gait: { style: "march", speed: 34, keep: 28 },
  attacks: [
    {
      id: "burst",
      color: "gold",
      reach: [0, 36],
      wind: 0.6,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.4, 2.2],
      strikes: [{ from: 0, to: 0.16, box: [-22, -30, 22, 0], hit: 11 }],
    },
    {
      id: "roll",
      color: "red",
      reach: [44, 200],
      wind: 0.8,
      lasts: 0.95,
      rest: 1.4,
      cool: [2.8, 4],
      lean: -26,
      pushes: [{ from: 0, to: 0.9, vx: 250 }],
      strikes: [{ from: 0, to: 0.9, box: [-10, -18, 11, 0], hit: 10 }],
    },
  ],
  always: (e) => onFall(e, (fallen) => floorBlast(fallen, fallen.x, LEFT_BEHIND)),
});
