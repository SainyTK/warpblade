import type { BossScript, ScriptBeat, StrikeShape } from "../../../types/bossFight";
import { rng } from "../../state";
import { bothSides, heroSpot, spot } from "../aims";

const inkLine = (shape: StrikeShape, wind: number): ScriptBeat => ({
  wind,
  hold: 0.2,
  poses: ["wind", "shoot"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 0, far: 140, shape, ripple: 0.3 }) }),
});

const PASSAGES: readonly (readonly StrikeShape[])[] = [
  ["low", "low", "high"],
  ["low", "high", "low"],
  ["high", "low", "low"],
];

/** reads a passage aloud: a low line is jumped, a high line passes over a hero who keeps to the floor */
export const grandTomeguard: BossScript = {
  every: [6.5, 5],
  matter: "ink",
  roar: "wind",
  hit: 16,
  beats: (phase) => {
    if (phase === 1) return [inkLine("low", 0.95), inkLine("high", 0.75)];
    return rng.pick(PASSAGES).map((shape, i) => inkLine(shape, i ? 0.65 : 0.9));
  },
};

const swallow = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.55,
  poses: ["burrow", "dive"],
  leap: { seconds: 0.55, height: 0, pose: "blink" },
  aim: () => {
    const x = heroSpot(24);
    return {
      leapTo: x,
      zones: [spot(x, 24), ...bothSides(x, { near: 26, far: 96, shape: "low", delay: 0.12, ripple: 0.35 })],
    };
  },
});

/** swims under the floor and bursts up where it is lit: leave the light, hop the ink */
export const pagewyrm: BossScript = {
  every: [7, 5.5],
  matter: "ink",
  roar: "wind",
  hit: 19,
  beats: (phase) => {
    if (phase === 1) return [swallow(1.15)];
    if (phase === 2) return [swallow(1.05), swallow(0.95)];
    return [swallow(1), swallow(0.9), swallow(0.9)];
  },
};
