import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { ahead, bothSides, heroSpot, spot } from "../aims";

const surface = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.14,
  poses: ["burrow", "hop"],
  leap: { seconds: 0.4, height: 0, pose: "burrow" },
  aim: () => {
    const x = heroSpot(18);
    return { leapTo: x, zones: [spot(x, 21)] };
  },
});

/** hunts from under the floor and comes up where the hero stands, again and again: keep moving */
export const voidReaver: BossScript = {
  every: [6.5, 5],
  matter: "void",
  roar: "wind",
  hit: 16,
  beats: (phase) => (phase === 1 ? [0.95, 0.65] : [0.85, 0.6, 0.6, 0.6]).map(surface),
};

const cleave = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["wind", "swipe"],
  aim: (e) => ({ zones: ahead(e, { near: -4, far: 120, shape: "tall", ripple: 0.1 }) }),
});

const crown = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.2,
  poses: ["summon", "volley"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 44, far: 150, shape: "tall" }) }),
});

const quake = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["volley", "swipe"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 4, far: 156, shape: "low", ripple: 0.5 }) }),
});

/** asks for every answer in turn: its back, its feet, then the air */
export const abyssSovereign: BossScript = {
  every: [7, 5],
  matter: "fire",
  roar: "summon",
  hit: 19,
  beats: (phase) => {
    if (phase === 1) return [cleave(1)];
    if (phase === 2) return [cleave(0.9), crown(0.85)];
    return [cleave(0.85), crown(0.8), quake(0.65)];
  },
};
