import { lob, paintedFoe, shootFan } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { ROSE } from "../colors";
import { lotusMine } from "./effects/lotusMine";

const PETAL: ShotSpec = { look: { style: "petal", ramp: ROSE, size: 4 }, speed: 135, hit: 10, life: 1.7 };
const THROW = 0.7;
const APART = 44;

const seed =
  (offset: number) =>
  (e: Enemy): void => {
    const bud: ShotSpec = {
      look: { style: "bubble", ramp: ROSE, size: 4 },
      speed: 0,
      gravity: 340,
      hit: 6,
      ends: (x) => lotusMine(e, x),
    };
    lob(e, bud, [14, 30], hero.x + offset, THROW);
  };

export const lotuswitch = paintedFoe({
  body: { half: 12, tall: 32 },
  role: "caster",
  light: hex("#ff8ac0"),
  gait: { style: "march", speed: 30, keep: 108, back: 70 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 150],
      lift: 70,
      wind: 0.6,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.8, 2.8],
      cues: [{ at: 0.03, play: (e) => shootFan(e, PETAL, [16, 20], 3, 0.7) }],
    },
    {
      id: "seed",
      color: "red",
      reach: [20, 180],
      lift: 90,
      wind: 0.7,
      lasts: 0.8,
      rest: 1,
      cool: [3.4, 4.8],
      cues: [
        { at: 0.02, play: seed(0) },
        { at: 0.16, play: seed(APART) },
        { at: 0.3, play: seed(-APART) },
      ],
    },
  ],
});
