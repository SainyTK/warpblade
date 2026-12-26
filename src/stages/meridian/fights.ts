import { bothSides, closingIn, tilesAt } from "../../game/bossFight/aims";
import type { BossScript, ScriptBeat, StageFights, StrikeZone } from "../../types/bossFight";
import type { Enemy } from "../../types/enemy";
import { LIGHTS } from "./inks";

const DIAL = { count: 11, width: 32 } as const;
const DASH = 150;

type Tile = 0 | 1;

const tick = (wind: number, odd: Tile): ScriptBeat => ({
  wind,
  hold: 0.08,
  poses: ["charge", "volley"],
  aim: (e) => ({ zones: tilesAt(e.x, { ...DIAL, odd }) }),
});

const midnight = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.3,
  poses: ["summon", "beam"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 6, far: DASH, shape: "low", ripple: 0.4 }) }),
});

const clockduelist: BossScript = {
  every: [6.5, 5],
  matter: "ice",
  roar: "charge",
  hit: 10,
  beats: (phase) => {
    if (phase === 1) {
      return [tick(1.05, 1), tick(0.85, 0)];
    }
    if (phase === 2) {
      return [tick(0.95, 1), tick(0.78, 0), tick(0.78, 1)];
    }
    return [tick(0.9, 1), tick(0.7, 0), tick(0.7, 1), midnight(0.85)];
  },
};

const HAND = { reach: 168, feet: 34 } as const;

type Way = 1 | -1;

const acrossFloor = (e: Enemy, way: Way, ripple: number): StrikeZone[] => [
  { from: e.x - way * HAND.reach, to: e.x + way * HAND.reach, shape: "low", ripple },
];

const sweep = (wind: number, way: Way, ripple: number): ScriptBeat => ({
  wind,
  hold: 0.15,
  poses: ["charge", "volley"],
  aim: (e) => ({ zones: acrossFloor(e, (e.face * way) as Way, ripple) }),
});

const twelve = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.35,
  poses: ["summon", "beam"],
  aim: (e) => ({ zones: closingIn(e.x, { near: HAND.feet, far: HAND.reach, shape: "tall", ripple: 0.4 }) }),
});

const grandautomaton: BossScript = {
  every: [7, 5.5],
  matter: "storm",
  roar: "summon",
  hit: 15,
  beats: (phase) => {
    if (phase === 1) {
      return [sweep(1, 1, 1)];
    }
    if (phase === 2) {
      return [sweep(0.9, 1, 0.85), sweep(0.6, -1, 0.85)];
    }
    return [sweep(0.85, 1, 0.75), sweep(0.55, -1, 0.75), twelve(0.95)];
  },
};

export const MERIDIAN_FIGHTS: StageFights = {
  mini: { type: "clockduelist", script: clockduelist },
  boss: {
    type: "grandautomaton",
    profile: {
      epithet: "Heart of the Brass City",
      power: 1.15,
      light: LIGHTS.brass,
      adds: ["windupsoldier", "tickfly"],
      drivesPhase: true,
      script: grandautomaton,
    },
  },
};
