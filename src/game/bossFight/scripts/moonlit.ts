import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { ahead, bothSides, closingIn } from "./aims";

const graveSweep = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.3,
  poses: ["wind", "swipe"],
  aim: (e) => ({ zones: ahead(e, { near: -4, far: 116, shape: "tall", ripple: 0.12 }) }),
});

/** burns all the ground before it: only its back is safe */
export const gravewarden: BossScript = {
  every: [6.5, 5],
  matter: "moonfire",
  roar: "wind",
  hit: 17,
  beats: (phase) => (phase === 1 ? [graveSweep(1)] : [graveSweep(0.9), graveSweep(0.7), graveSweep(0.95)]),
};

const called = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.2,
  poses: ["charge", "shoot"],
  aim: (e) => ({ zones: closingIn(e.x, { near: 6, far: 156, shape: "low", ripple: 0.65 }) }),
});

const sent = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.2,
  poses: ["volley", "beam"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 6, far: 156, shape: "low", ripple: 0.65 }) }),
});

/** calls the moonfire home from both ends of the field, then sends it out again: jump each time it passes */
export const gloamShepherd: BossScript = {
  every: [7, 5.5],
  matter: "moonfire",
  roar: "summon",
  hit: 18,
  beats: (phase) => {
    if (phase === 1) return [called(0.95)];
    if (phase === 2) return [called(0.9), sent(0.55)];
    return [sent(0.8), called(0.5), sent(0.55)];
  },
};
