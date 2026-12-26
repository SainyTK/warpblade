import { bothSides, closingIn, heroSpot, spot } from "../../game/bossFight/aims";
import type { BossScript, ScriptBeat, StageFights } from "../../types/bossFight";
import { KNIGHT_LIGHT } from "./colors";
import { arriveDuring, hurlOver, rainSwords } from "./knight";

const CUT = { half: 22, field: 112, edge: 46 } as const;

function cutThenDrown(cutWind: number, drownWind: number): ScriptBeat[] {
  let at = 0;
  return [
    {
      wind: cutWind,
      hold: 0.06,
      poses: ["burrow", "leap"],
      leap: { seconds: 0.12, height: 0, pose: "burrow" },
      aim: () => {
        at = heroSpot(CUT.edge);
        return { leapTo: at, zones: [spot(at, CUT.half)] };
      },
    },
    {
      wind: drownWind,
      hold: 0.18,
      poses: ["summon", "volley"],
      aim: () => ({ zones: bothSides(at, { near: CUT.half - 2, far: CUT.field, shape: "tall" }) }),
    },
  ];
}

const oathlessshade: BossScript = {
  every: [6.5, 5],
  matter: "void",
  roar: "hop",
  hit: 10,
  beats: (phase) => {
    if (phase === 1) {
      return cutThenDrown(1, 1.05);
    }
    if (phase === 2) {
      return cutThenDrown(0.88, 0.92);
    }
    return [...cutThenDrown(0.85, 0.86), ...cutThenDrown(0.78, 0.82)];
  },
};

const SWORD = { half: 19, edge: 26 } as const;
const ARRIVES = { before: 0.36, near: 0, far: 104, ripple: 0.3 } as const;
const RAIN = { near: 46, far: 190, ripple: 0.6 } as const;
const FEET = 50;

interface Throws {
  at: number;
}

const throwAt = (out: Throws, wind: number): ScriptBeat => ({
  wind,
  hold: 0.06,
  poses: ["charge", "shoot"],
  aim: (e) => {
    out.at = heroSpot(SWORD.edge);
    hurlOver(e, out.at, wind);
    return { zones: [spot(out.at, SWORD.half)] };
  },
});

const arriveThere = (out: Throws, wind: number): ScriptBeat => ({
  wind,
  hold: 0.22,
  poses: ["shoot", "volley"],
  aim: (e) => {
    arriveDuring(e, out.at, wind - ARRIVES.before, "shoot", "blink");
    return { zones: bothSides(out.at, { ...ARRIVES, shape: "low" }) };
  },
});

const callRain = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.05,
  poses: ["summon", "summon"],
  aim: (e) => {
    const zones = closingIn(e.x, { ...RAIN, shape: "tall" });
    rainSwords(e, zones, wind, RAIN.ripple);
    return { zones };
  },
});

const cutAround = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.1,
  poses: ["hop", "beam"],
  aim: (e) => ({ zones: [spot(e.x, FEET)] }),
});

const firstknight: BossScript = {
  every: [7, 5.8],
  matter: "rift",
  roar: "summon",
  hit: 14,
  beats: (phase) => {
    const out: Throws = { at: 0 };
    if (phase === 1) {
      return [throwAt(out, 0.95), arriveThere(out, 0.85)];
    }
    if (phase === 2) {
      return [throwAt(out, 0.85), throwAt(out, 0.62), throwAt(out, 0.62), arriveThere(out, 0.78)];
    }
    return [callRain(0.95), cutAround(0.72), throwAt(out, 0.62), arriveThere(out, 0.74)];
  },
};

export const FIRSTRIFT_FIGHTS: StageFights = {
  mini: { type: "oathlessshade", script: oathlessshade },
  boss: {
    type: "firstknight",
    profile: {
      epithet: "He Threw the Sword and Never Came Back",
      power: 1.15,
      light: KNIGHT_LIGHT,
      adds: ["fallenknight", "swordwisp"],
      drivesPhase: true,
      script: firstknight,
    },
  },
};
