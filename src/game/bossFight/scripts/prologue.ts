import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { ahead, bothSides } from "../aims";

const rootLine: ScriptBeat = {
  wind: 0.95,
  hold: 0.35,
  poses: ["charge", "burrow"],
  aim: (e) => ({ zones: ahead(e, { near: 12, far: 170, shape: "low", ripple: 0.5 }) }),
};

const rootsAround = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.3,
  poses: ["charge", "burrow"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 8, far: 120, shape: "low", ripple: 0.35 }) }),
});

const branchOverhead: ScriptBeat = {
  wind: 0.6,
  hold: 0.3,
  poses: ["wind", "swipe"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 0, far: 110, shape: "high" }) }),
};

/** drives both arms into the floor: jump the roots or stand behind it, and its arms stay stuck */
export const oakheart: BossScript = {
  every: [7, 5.5],
  matter: "root",
  roar: "volley",
  hit: 18,
  beats: (phase) => {
    if (phase === 1) return [rootLine];
    if (phase === 2) return [rootLine, rootsAround(0.55)];
    return [rootsAround(0.8), branchOverhead, rootsAround(0.6)];
  },
};
