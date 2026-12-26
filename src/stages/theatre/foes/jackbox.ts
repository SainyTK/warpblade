import { lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { FoeCue, ShotSpec } from "../../../types/foeMoves";
import { LIGHTS, ROSE } from "../inks";

const BALL: ShotSpec = {
  look: { style: "orb", ramp: ROSE, size: 4 },
  speed: 0,
  gravity: 520,
  bounces: 1,
  life: 3,
  hit: 7,
};
const JUGGLE = [
  { at: 0, short: 26, seconds: 0.62 },
  { at: 0.16, short: 0, seconds: 0.74 },
  { at: 0.32, short: -30, seconds: 0.86 },
] as const;
const HANDS = [20, 26] as const;

const toss = (e: Enemy, short: number, seconds: number): void => lob(e, BALL, HANDS, hero.x - e.face * short, seconds);

const juggled: readonly FoeCue[] = JUGGLE.map(({ at, short, seconds }) => ({
  at,
  play: (e) => toss(e, short, seconds),
}));

const headbutt = (): void => {
  shake(0.14, 1.8);
  sfx.boom();
};

export const jackbox = paintedFoe({
  body: { half: 12, tall: 28 },
  role: "caster",
  light: LIGHTS.toy,
  gait: { style: "hop", speed: 70, rise: 118, every: 1, keep: 104 },
  attacks: [
    {
      id: "juggle",
      color: "gold",
      reach: [54, 150],
      wind: 0.64,
      lasts: 0.6,
      rest: 0.7,
      cool: [2.8, 4],
      cues: juggled,
    },
    {
      id: "pop",
      color: "red",
      reach: [0, 52],
      wind: 0.76,
      lasts: 0.4,
      rest: 1,
      cool: [1.6, 2.6],
      strikes: [{ from: 0.02, to: 0.18, box: [6, -32, 40, 0], hit: 17 }],
      cues: [{ at: 0.03, play: headbutt }],
    },
  ],
});
