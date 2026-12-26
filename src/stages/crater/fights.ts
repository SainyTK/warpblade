import { bothSides, heroSpot, spot } from "../../game/bossFight/aims";
import type { BossScript, ScriptBeat, StageFights, StrikeZone } from "../../types/bossFight";
import { hex } from "../../utils/color";
import { spendFed } from "./device";
import { inhale } from "./foes/effects/inhale";

const FALL_HALF = 25;
const TAIL = 128;
const STREAK = 140;

const comet = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.22,
  poses: ["charge", "hop"],
  leap: { seconds: 0.52, height: 150, pose: "leap" },
  aim: () => {
    const x = heroSpot(FALL_HALF);
    return {
      leapTo: x,
      zones: [
        spot(x, FALL_HALF),
        ...bothSides(x, { near: FALL_HALF + 2, far: TAIL, shape: "low", delay: 0.12, ripple: 0.42 }),
      ],
    };
  },
});

const streak = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["burrow", "shoot"],
  aim: (e) => ({
    rushTo: e.x + e.face * STREAK,
    zones: [{ from: e.x + e.face * 8, to: e.x + e.face * (STREAK + 12), shape: "low", ripple: 0.4 }],
  }),
});

const cometknight: BossScript = {
  every: [6, 4.5],
  matter: "storm",
  roar: "summon",
  hit: 17,
  beats: (phase) => {
    if (phase === 1) {
      return [comet(1.15)];
    }
    if (phase === 2) {
      return [comet(1.05), streak(0.75)];
    }
    return [comet(1), streak(0.7), comet(0.9)];
  },
};

const BITE = { near: 0, far: 84 } as const;
const SPAT = { half: 17, apart: 46, delay: 0.14 } as const;

const breathe = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.2,
  poses: ["beam", "hop"],
  aim: (e) => {
    inhale(e, wind);
    return { zones: [{ from: e.x + e.face * BITE.near, to: e.x + e.face * BITE.far, shape: "tall" }] };
  },
});

function spatStars(count: number): StrikeZone[] {
  const middle = heroSpot(SPAT.half);
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const x = middle + side * Math.ceil(i / 2) * SPAT.apart;
    return { ...spot(x, SPAT.half), delay: i * SPAT.delay };
  });
}

const spitOut = (wind: number, least: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["dive", "shoot"],
  aim: () => ({ zones: spatStars(least + spendFed() * 2) }),
});

const flop = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.3,
  poses: ["charge", "lunge"],
  leap: { seconds: 0.5, height: 74, pose: "leap" },
  aim: () => {
    const x = heroSpot(32);
    return {
      leapTo: x,
      zones: [spot(x, 32), ...bothSides(x, { near: 34, far: 150, shape: "low", delay: 0.12, ripple: 0.45 })],
    };
  },
});

const stareater: BossScript = {
  every: [6.5, 5],
  matter: "rift",
  roar: "summon",
  hit: 19,
  beats: (phase) => {
    if (phase === 1) {
      return [breathe(1.7), spitOut(1, 1)];
    }
    if (phase === 2) {
      return [breathe(1.5), spitOut(0.9, 2), flop(0.95)];
    }
    return [flop(0.9), breathe(1.35), spitOut(0.8, 3), flop(0.85)];
  },
};

export const CRATER_FIGHTS: StageFights = {
  mini: { type: "cometknight", script: cometknight },
  boss: {
    type: "stareater",
    profile: {
      epithet: "It Is Still Hungry",
      power: 1.15,
      light: hex("#ffc860"),
      adds: ["crystalcrab", "cometwisp"],
      drivesPhase: true,
      script: stareater,
    },
  },
};
