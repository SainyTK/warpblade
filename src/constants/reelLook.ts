import { SPARKS } from "./palette";

export const REEL_LOOK = {
  flash: 0.08,
  strikeSparks: 10,
  hitSparks: 3,
  shake: 0.15,
  shakeAmp: 2,
  hitStop: 0.05,
  pitch: 1.6,
  wordLift: 8,
  ring: { from: 6, to: 30, life: 0.25 },
  pulse: 5,
  closing: 0.4,
  closingBlink: 10,
  fade: 0.15,
  mote: { every: 0.12, life: 0.5, rise: 20, size: 2 },
  outline: [SPARKS.hot[1], SPARKS.hot[0]],
  ringRamp: [SPARKS.hot[0], SPARKS.hot[1], SPARKS.hot[2]],
} as const;
