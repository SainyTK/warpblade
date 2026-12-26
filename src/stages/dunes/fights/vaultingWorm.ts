import { clampStageX } from "../../../game/adventure";
import { bothSides, spot } from "../../../game/bossFight/aims";
import { hero } from "../../../game/state";
import type { BossScript, ScriptBeat } from "../../../types/bossFight";

const BESIDE = 62;
const EDGE = 26;
const HOLE = 25;
const PLOUGH_AFTER = 0.3;
const VAULT = { seconds: 0.62, height: 60 } as const;
const WAKE = { near: HOLE + 2, far: 118, shape: "low", delay: 0.08, ripple: 0.36 } as const;

const breach = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.1,
  poses: ["burrow", "hop"],
  leap: { seconds: wind - PLOUGH_AFTER, height: 0, pose: "charge" },
  aim: (e) => {
    const x = clampStageX(hero.x - e.face * BESIDE, EDGE);
    return { leapTo: x, zones: [spot(x, HOLE)] };
  },
});

const vault = (wind: number, wakes: boolean): ScriptBeat => ({
  wind,
  hold: 0.16,
  poses: ["hop", "dive"],
  leap: { ...VAULT, pose: "leap" },
  aim: (e) => {
    const x = clampStageX(hero.x + e.face * BESIDE, EDGE);
    return { leapTo: x, zones: [spot(x, HOLE), ...(wakes ? bothSides(x, WAKE) : [])] };
  },
});

/** comes up beside the hero and leaps clean over them into the sand: stay under the arch, off the holes */
export const vaultingWorm: BossScript = {
  every: [7, 5.5],
  matter: "mud",
  roar: "summon",
  hit: 18,
  beats: (phase) => {
    if (phase === 1) {
      return [breach(1.25), vault(1.1, true)];
    }
    if (phase === 2) {
      return [breach(1.1), vault(0.95, false), vault(0.95, true)];
    }
    return [breach(1), vault(0.85, false), vault(0.82, false), vault(0.82, true)];
  },
};
