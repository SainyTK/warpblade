import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { bothSides, heroSpot, march, spot } from "../aims";

const CHOIR = { count: 5, width: 28 } as const;

const verse = (wind: number, beat: number, way: 1 | -1): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["summon", "shoot"],
  aim: (e) => ({ zones: march(heroSpot(CHOIR.width), e.face * way, { ...CHOIR, beat }) }),
});

/** ice falls in a row, one stretch after another: walk into where it has already fallen */
export const rimeOracle: BossScript = {
  every: [6.5, 5],
  matter: "ice",
  roar: "summon",
  hit: 16,
  beats: (phase) => (phase === 1 ? [verse(0.9, 0.3, 1)] : [verse(0.8, 0.24, 1), verse(0.6, 0.24, -1)]),
};

const farIce = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["volley", "shoot"],
  aim: (e) => ({ zones: bothSides(e.x, { near: 46, far: 150, shape: "tall" }) }),
});

const nearIce = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["wind", "swipe"],
  aim: (e) => ({ zones: [spot(e.x, 54)] }),
});

/** freezes the floor far from it, so the safe place is at its feet; later the ice moves in and the hero must leave */
export const rimeclaw: BossScript = {
  every: [7, 5.5],
  matter: "ice",
  roar: "volley",
  hit: 18,
  beats: (phase) => {
    if (phase === 1) return [farIce(1.05)];
    if (phase === 2) return [farIce(0.95), nearIce(0.8)];
    return [nearIce(0.85), farIce(0.75), nearIce(0.75)];
  },
};
