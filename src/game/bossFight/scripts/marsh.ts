import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { clampStageX } from "../../adventure";
import { ahead, bothSides, heroSpot, spot } from "../aims";

const hop: ScriptBeat = {
  wind: 0.7,
  hold: 0.12,
  poses: ["wind", "recover"],
  leap: { seconds: 0.4, height: 34, pose: "hop" },
  aim: () => {
    const x = heroSpot(20);
    return { leapTo: x, zones: [spot(x, 20)] };
  },
};

const crash: ScriptBeat = {
  wind: 1.05,
  hold: 0.25,
  poses: ["wind", "recover"],
  leap: { seconds: 0.6, height: 84, pose: "hop" },
  aim: () => {
    const x = heroSpot(20);
    return {
      leapTo: x,
      zones: [spot(x, 28), ...bothSides(x, { near: 30, far: 100, shape: "low", delay: 0.1, ripple: 0.35 })],
    };
  },
};

/** leaps high and lands on its belly where the hero stood: leave the lit floor, then hop the mud */
export const mireKing: BossScript = {
  every: [6.5, 5],
  matter: "mud",
  roar: "wind",
  hit: 16,
  beats: (phase) => (phase === 1 ? [crash] : [hop, hop, crash]),
};

const SLIDE = 160;

const slide = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.3,
  poses: ["dive", "lunge"],
  aim: (e) => ({
    rushTo: clampStageX(e.x + e.face * SLIDE, 18),
    zones: ahead(e, { near: 6, far: SLIDE + 14, shape: "low", ripple: 0.7 }),
  }),
});

/** throws itself along the floor: jump the slide or be behind it, and it lies stuck in its own mud */
export const bogHulk: BossScript = {
  every: [7, 5.5],
  matter: "mud",
  roar: "volley",
  hit: 18,
  beats: (phase) => {
    if (phase === 1) return [slide(1)];
    if (phase === 2) return [slide(0.9), slide(0.6)];
    return [slide(0.8), slide(0.55), slide(0.85)];
  },
};
