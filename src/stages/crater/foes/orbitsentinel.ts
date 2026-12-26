import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";
import { holdField } from "./effects/orbitField";
import { RING, throwRing } from "./effects/thrownRing";

export const orbitsentinel = paintedFoe({
  body: { half: 12, tall: 38 },
  role: "guard",
  light: hex("#8fd8ff"),
  gait: { style: "march", speed: 24, keep: 36 },
  guards: true,
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 46],
      wind: 0.66,
      lasts: 0.4,
      rest: 0.85,
      cool: [1.4, 2.2],
      lean: -6,
      pushes: [{ from: 0, to: 0.1, vx: 100 }],
      strikes: [{ from: 0.04, to: 0.18, box: [2, -30, 31, 0], hit: 13 }],
    },
    {
      id: "ring",
      color: "red",
      weight: 0.7,
      reach: [40, 108],
      wind: 0.72,
      lasts: RING.seconds,
      rest: 0.6,
      cool: [6, 7.6],
      cues: [{ at: 0.02, play: throwRing }],
    },
  ],
  always: holdField,
  more: { material: "armour" },
});
