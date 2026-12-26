import { clampStageX, stageLeft, stageRight } from "../../game/adventure";
import { bothSides, heroSpot } from "../../game/bossFight/aims";
import { hero } from "../../game/state";
import type { BossScript, ScriptBeat, StageFights } from "../../types/bossFight";
import { QUEEN_LIGHT } from "./colors";
import { type Lane, sendRiver } from "./swarm";

const DRILL_REACH = 170;
const DRILL_EDGE = 60;

function drill(order: readonly number[], winds: readonly number[]): ScriptBeat[] {
  let line = 0;
  return order.map((side, i) => ({
    wind: winds[i],
    hold: 0.12,
    poses: ["summon", "volley"],
    aim: () => {
      line = i ? line : heroSpot(DRILL_EDGE);
      return { zones: [{ from: line, to: line + side * DRILL_REACH, shape: "tall", ripple: 0.12 }] };
    },
  }));
}

const awayFromCrowd = (): number => (hero.x > (stageLeft() + stageRight()) / 2 ? -1 : 1);

const royalguard: BossScript = {
  every: [6.5, 5],
  matter: "rift",
  roar: "summon",
  hit: 16,
  beats: (phase) => {
    const first = awayFromCrowd();
    if (phase === 1) {
      return drill([first, -first], [1, 0.75]);
    }
    if (phase === 2) {
      return drill([first, -first, first], [0.9, 0.68, 0.68]);
    }
    return drill([first, -first, -first, first], [0.85, 0.65, 0.6, 0.65]);
  },
};

const FLIGHT = 0.95;
const HALF_FIELD = 190;

const river = (dir: number, lane: Lane, wind: number): ScriptBeat => ({
  wind,
  hold: 0.1,
  poses: ["summon", "charge"],
  aim: (e) => {
    const middle = (e.x + hero.x) / 2;
    const from = clampStageX(middle - dir * HALF_FIELD, 4);
    const to = clampStageX(middle + dir * HALF_FIELD, 4);
    sendRiver({ from, to, lane, wind, seconds: FLIGHT });
    return { zones: [{ from, to, shape: lane, ripple: FLIGHT }] };
  },
});

const gust = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.2,
  poses: ["charge", "volley"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 0, far: 74, shape: "tall" }) }),
});

const hivemother: BossScript = {
  every: [7.5, 6],
  matter: "rift",
  roar: "charge",
  hit: 17,
  beats: (phase) => {
    const side = awayFromCrowd();
    if (phase === 1) {
      return [river(side, "low", 1)];
    }
    if (phase === 2) {
      return [river(side, "low", 0.95), river(-side, "high", 0.7)];
    }
    return [river(side, "low", 0.85), river(-side, "high", 0.6), river(side, "low", 0.6), gust(0.7)];
  },
};

export const HIVE_FIGHTS: StageFights = {
  mini: { type: "royalguard", script: royalguard },
  boss: {
    type: "hivemother",
    profile: {
      epithet: "A Thousand Wings, One Will",
      power: 1.15,
      light: QUEEN_LIGHT,
      adds: ["stingersoldier", "workerbee"],
      drivesPhase: true,
      script: hivemother,
    },
  },
};
