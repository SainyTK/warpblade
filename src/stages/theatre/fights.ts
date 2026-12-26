import { bothSides, heroSpot, spot } from "../../game/bossFight/aims";
import type { BossScript, ScriptBeat, StageFights, StrikeZone } from "../../types/bossFight";
import { LIGHTS } from "./inks";

const HALL = 150;

const highNote = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.15,
  poses: ["charge", "volley"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 0, far: HALL, shape: "high", ripple: 0.28 }) }),
});

const lowNote = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.15,
  poses: ["charge", "lunge"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 0, far: HALL, shape: "low", ripple: 0.28 }) }),
});

const HELD = { quiet: 38, breaths: 5, every: 0.3 } as const;

const heldNote = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.4,
  poses: ["charge", "beam"],
  aim: (e) => ({
    zones: Array.from({ length: HELD.breaths }, (_, i) => i * HELD.every).flatMap((delay) =>
      bothSides(e.x, { near: HELD.quiet, far: HALL, shape: "tall", delay }),
    ),
  }),
});

const maskedtenor: BossScript = {
  every: [6.5, 5],
  matter: "storm",
  roar: "beam",
  hit: 12,
  beats: (phase) => {
    if (phase === 1) {
      return [lowNote(1.05), heldNote(1)];
    }
    if (phase === 2) {
      return [highNote(0.95), lowNote(0.8), heldNote(0.95)];
    }
    return [lowNote(0.9), highNote(0.7), lowNote(0.75), heldNote(0.9)];
  },
};

const CAGE = { bars: 30, thick: 15, out: 40 } as const;

function cageBars(x: number): StrikeZone[] {
  return [-1, 1].flatMap((side) => [CAGE.bars, CAGE.bars + CAGE.out].map((away) => spot(x + side * away, CAGE.thick)));
}

const stringsFall = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.1,
  poses: ["charge", "volley"],
  aim: () => ({ zones: cageBars(heroSpot(CAGE.bars)) }),
});

const stringsPull = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["volley", "lunge"],
  aim: () => ({ zones: [spot(heroSpot(CAGE.bars), CAGE.bars)] }),
});

const hauledUp = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.35,
  poses: ["charge", "beam"],
  leap: { seconds: 0.62, height: 78, pose: "leap" },
  aim: () => {
    const x = heroSpot(CAGE.bars);
    return {
      leapTo: x,
      zones: [spot(x, 32), ...bothSides(x, { near: 34, far: 120, shape: "low", delay: 0.1, ripple: 0.35 })],
    };
  },
});

const stringmaster: BossScript = {
  every: [7, 5.5],
  matter: "bolt",
  roar: "charge",
  hit: 18,
  beats: (phase) => {
    if (phase === 1) {
      return [stringsFall(1), stringsPull(0.85)];
    }
    if (phase === 2) {
      return [stringsFall(0.9), stringsPull(0.75), stringsFall(0.75), stringsPull(0.7)];
    }
    return [stringsFall(0.8), stringsPull(0.7), hauledUp(1.05)];
  },
};

export const THEATRE_FIGHTS: StageFights = {
  mini: { type: "maskedtenor", script: maskedtenor },
  boss: {
    type: "stringmaster",
    profile: {
      epithet: "Every String Leads Here",
      power: 1.15,
      light: LIGHTS.string,
      adds: ["harlequin", "paperbat"],
      drivesPhase: true,
      script: stringmaster,
    },
  },
};
