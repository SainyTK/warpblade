import { GROUND } from "../../../constants/stage";
import { clampStageX } from "../../../game/adventure";
import { hero, rng } from "../../../game/state";
import type { BossScript, ScriptBeat, StrikeZone } from "../../../types/bossFight";
import { showOpenGate } from "./openGate";

const GATE = { half: 21, wall: 210, nearest: 30, farthest: 62, edge: 40 } as const;
const HIGH_WATER = { delay: 0.42 } as const;

function gateX(): number {
  const side = rng.chance(0.5) ? 1 : -1;
  const away = rng.range(GATE.nearest, GATE.farthest);
  const wanted = hero.x + side * away;
  const held = clampStageX(wanted, GATE.edge);
  return held === wanted ? held : clampStageX(hero.x - side * away, GATE.edge);
}

const lockedFloor = (x: number): StrikeZone[] => [
  { from: x - GATE.half - GATE.wall, to: x - GATE.half, shape: "tall" },
  { from: x + GATE.half, to: x + GATE.half + GATE.wall, shape: "tall" },
];

const waterThrough = (x: number): StrikeZone => ({
  from: x - GATE.half,
  to: x + GATE.half,
  shape: "low",
  delay: HIGH_WATER.delay,
});

const gate = (wind: number, flooded = false): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["wind", "swipe"],
  aim: (e) => {
    const x = gateX();
    showOpenGate(e, { x, half: GATE.half, floor: GROUND, seconds: wind });
    return { zones: flooded ? [...lockedFloor(x), waterThrough(x)] : lockedFloor(x) };
  },
});

export const tidewarden: BossScript = {
  every: [6.5, 5],
  matter: "fire",
  roar: "summon",
  hit: 16,
  beats: (phase) => {
    if (phase === 1) {
      return [gate(1.2)];
    }
    if (phase === 2) {
      return [gate(1.1), gate(0.95)];
    }
    return [gate(1.05), gate(0.9), gate(0.95, true)];
  },
};
