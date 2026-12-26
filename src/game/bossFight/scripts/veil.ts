import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { bothSides, heroSpot, spot } from "../aims";

const CELL = 18;

function cage(barsWind: number, cellWind: number): ScriptBeat[] {
  let center = 0;
  return [
    {
      wind: barsWind,
      hold: 0.15,
      poses: ["summon", "volley"],
      aim: () => {
        center = heroSpot(CELL + 24);
        return { zones: bothSides(center, { near: CELL, far: CELL + 40, shape: "tall" }) };
      },
    },
    {
      wind: cellWind,
      hold: 0.25,
      poses: ["wind", "volley"],
      aim: () => ({ zones: [spot(center, CELL + 6)] }),
    },
  ];
}

/** drops a cage around the hero and then crushes it: hold still for the bars, then get out */
export const riftWarden: BossScript = {
  every: [7, 5.5],
  matter: "rift",
  roar: "summon",
  hit: 18,
  beats: (phase) => (phase === 1 ? cage(0.95, 0.75) : [...cage(0.85, 0.65), ...cage(0.7, 0.65)]),
};
