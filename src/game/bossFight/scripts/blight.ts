import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { rng } from "../../state";
import { bothSides, heroSpot } from "../aims";

const pulse = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.1,
  poses: ["wind", "recover"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 4, far: 136, shape: "low", ripple: 0.45 }) }),
});

/** rings of rot run out along the floor to a beat: skip each one like a rope, and mind the late one */
export const rotQueen: BossScript = {
  every: [6.5, 5],
  matter: "rot",
  roar: "wind",
  hit: 15,
  beats: (phase) => [0.9, 0.55, ...(phase === 1 ? [] : [0.5, 1.05])].map(pulse),
};

const PATCH = { half: 17, away: 36, field: 104 } as const;

const bloom = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["charge", "burrow"],
  aim: () => {
    const x = heroSpot(PATCH.away + PATCH.half);
    const clean = x + rng.pick([-1, 1]) * PATCH.away;
    return {
      zones: [
        { from: clean - PATCH.half, to: x - PATCH.field, shape: "tall" },
        { from: clean + PATCH.half, to: x + PATCH.field, shape: "tall" },
      ],
    };
  },
});

/** rot blooms over the whole floor but for one clean patch: find it and stand there */
export const sporeheart: BossScript = {
  every: [7, 5.5],
  matter: "rot",
  roar: "summon",
  hit: 18,
  beats: (phase) => (phase === 1 ? [bloom(1.1)] : [bloom(1), bloom(0.85), bloom(0.85)].slice(0, phase)),
};
