import { paintedFoe, shootFan } from "../../../game/enemies/moveset";
import type { ShotSpec } from "../../../types/foeMoves";
import { LIGHTS, PLAYING_CARD } from "../inks";

const CARD: ShotSpec = {
  look: { style: "card", ramp: PLAYING_CARD, size: 4 },
  speed: 158,
  hit: 6,
};
const onlyAfterTheTumble = (): boolean => false;

export const harlequin = paintedFoe({
  body: { half: 8, tall: 32 },
  role: "fighter",
  light: LIGHTS.teal,
  gait: { style: "march", speed: 42, keep: 44, back: 24 },
  attacks: [
    {
      id: "tumble",
      color: "gold",
      reach: [0, 72],
      wind: 0.36,
      lasts: 0.4,
      rest: 0.5,
      cool: [1.3, 2.1],
      leap: { height: 24, until: 0.36, ahead: 26 },
      then: "slap",
    },
    {
      id: "slap",
      color: "gold",
      reach: [0, 0],
      when: onlyAfterTheTumble,
      wind: 0.5,
      tracks: true,
      lasts: 0.32,
      rest: 0.9,
      cool: [1.4, 2.2],
      pushes: [{ from: 0, to: 0.1, vx: 150 }],
      strikes: [{ from: 0.01, to: 0.16, box: [0, -28, 27, -2], hit: 13 }],
    },
    {
      id: "cards",
      color: "gold",
      reach: [84, 150],
      wind: 0.56,
      lasts: 0.36,
      rest: 0.6,
      cool: [2.8, 4],
      cues: [{ at: 0.02, play: (e) => shootFan(e, CARD, [14, 24], 3, 0.5) }],
    },
  ],
});
