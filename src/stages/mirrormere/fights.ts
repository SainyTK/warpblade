import { bothSides, heroSpot, spot } from "../../game/bossFight/aims";
import { rng } from "../../game/state";
import type { BossScript, ScriptBeat, StageFights } from "../../types/bossFight";
import type { Enemy } from "../../types/enemy";
import { hex } from "../../utils/color";
import { breakGlass } from "./foes/effects/copy";
import { falseQueens } from "./foes/effects/falseQueens";
import { standGlass } from "./foes/effects/twinGlass";

const CUT_HALF = 21;
const GLASS_BESIDE = 34;

function besideGlass(winds: readonly number[], swap: number | null): ScriptBeat[] {
  let pane: number | null = null;
  const paneFor = (e: Enemy): number => {
    if (pane === null) {
      const x = heroSpot(CUT_HALF);
      pane = x + (Math.sign(e.x - x) || 1) * GLASS_BESIDE;
      standGlass(e, pane);
    }
    return pane;
  };
  const cuts = winds.map(
    (wind): ScriptBeat => ({
      wind,
      hold: 0.12,
      poses: ["charge", "beam"],
      leap: { seconds: 0.34, height: 34, pose: "leap" },
      aim: (e) => {
        const glass = paneFor(e);
        const x = heroSpot(CUT_HALF);
        return { leapTo: x, zones: [spot(x, CUT_HALF), spot(2 * glass - x, CUT_HALF)] };
      },
    }),
  );
  if (swap === null) {
    return cuts;
  }
  return [
    ...cuts,
    {
      wind: swap,
      hold: 0.25,
      poses: ["charge", "lunge"],
      aim: (e) => {
        const glass = paneFor(e);
        const far = 2 * glass - e.x;
        return {
          face: Math.sign(glass - e.x) || e.face,
          rushTo: far,
          zones: [
            { from: e.x, to: glass, shape: "low", ripple: 0.26 },
            { from: far, to: glass, shape: "low", ripple: 0.26 },
          ],
        };
      },
    },
  ];
}

const glasstwin: BossScript = {
  every: [6, 4.5],
  matter: "ice",
  roar: "summon",
  hit: 16,
  beats: (phase) => {
    if (phase === 1) {
      return besideGlass([1, 0.75], null);
    }
    if (phase === 2) {
      return besideGlass([0.95, 0.7], 0.75);
    }
    return besideGlass([0.9, 0.65, 0.65], 0.7);
  },
};

const TWO_QUEENS = [-56, 56] as const;
const FOUR_QUEENS = [-122, -42, 42, 122] as const;
const COURT = 164;
const SAFE = 25;

const masquerade = (wind: number, places: readonly number[]): ScriptBeat => ({
  wind,
  hold: 0.2,
  poses: ["leap", "summon"],
  aim: (e) => {
    const middle = heroSpot(COURT);
    const stands = places.map((place) => middle + place);
    const real = rng.pick(stands);
    breakGlass(e.x, 70, 16);
    e.x = real;
    falseQueens(
      e,
      stands.filter((x) => x !== real),
      wind,
    );
    return {
      face: Math.sign(middle - real) || e.face,
      zones: [
        { from: middle - COURT, to: real - SAFE, shape: "tall" },
        { from: real + SAFE, to: middle + COURT, shape: "tall" },
      ],
    };
  },
});

const shardTide = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["charge", "swipe"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 6, far: 160, shape: "low", ripple: 0.5 }) }),
});

const mirrorqueen: BossScript = {
  every: [6.5, 5],
  matter: "ice",
  roar: "summon",
  hit: 18,
  beats: (phase) => {
    if (phase === 1) {
      return [masquerade(1.45, TWO_QUEENS)];
    }
    if (phase === 2) {
      return [masquerade(1.65, FOUR_QUEENS), shardTide(0.75)];
    }
    return [masquerade(1.5, FOUR_QUEENS), shardTide(0.7), masquerade(1.15, TWO_QUEENS)];
  },
};

export const MIRRORMERE_FIGHTS: StageFights = {
  mini: { type: "glasstwin", script: glasstwin },
  boss: {
    type: "mirrorqueen",
    profile: {
      epithet: "Fairest of the Drowned Lights",
      power: 1.15,
      light: hex("#c0e4ff"),
      adds: ["rippleblade", "glassbutterfly"],
      drivesPhase: true,
      script: mirrorqueen,
    },
  },
};
