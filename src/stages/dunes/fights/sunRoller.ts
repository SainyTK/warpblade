import { heroSpot, spot } from "../../../game/bossFight/aims";
import type { BeatAim, BossScript, ScriptBeat, StrikeZone } from "../../../types/bossFight";
import type { Enemy } from "../../../types/enemy";
import { releaseSun } from "./rollingSun";

const PATH = { near: 8, grown: 74, far: 186, small: 0.36, big: 0.42 } as const;
const ROLL_SECONDS = PATH.small + PATH.big;
const PILLAR_HALF = 20;

const outward = (x: number, dir: number): StrikeZone[] => [
  { from: x + dir * PATH.near, to: x + dir * PATH.grown, shape: "low", ripple: PATH.small },
  { from: x + dir * PATH.grown, to: x + dir * PATH.far, shape: "tall", delay: PATH.small, ripple: PATH.big },
];

const homeward = (x: number, dir: number): StrikeZone[] => [
  { from: x + dir * PATH.far, to: x + dir * PATH.grown, shape: "tall", ripple: PATH.big },
  { from: x + dir * PATH.grown, to: x + dir * PATH.near, shape: "low", delay: PATH.big, ripple: PATH.small },
];

type Way = "out" | "home";

function rollAim(e: Enemy, dirs: readonly number[], way: Way, wind: number): BeatAim {
  const [near, far] = [PATH.near, PATH.far];
  for (const dir of dirs) {
    releaseSun(e, {
      from: e.x + dir * (way === "out" ? near : far),
      to: e.x + dir * (way === "out" ? far : near),
      grows: way === "out",
      wind,
      seconds: ROLL_SECONDS,
    });
  }
  return { zones: dirs.flatMap((dir) => (way === "out" ? outward(e.x, dir) : homeward(e.x, dir))) };
}

const rollOut = (wind: number, both = false): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["charge", "lunge"],
  aim: (e) => rollAim(e, both ? [e.face, -e.face] : [e.face], "out", wind),
});

const callHome = (wind: number, both = false): ScriptBeat => ({
  wind,
  hold: 0.3,
  poses: ["summon", "volley"],
  aim: (e) => rollAim(e, both ? [e.face, -e.face] : [e.face], "home", wind),
});

const highNoon = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.35,
  poses: ["summon", "volley"],
  aim: () => ({ zones: [spot(heroSpot(PILLAR_HALF), PILLAR_HALF)] }),
});

/** rolls a small sun that grows as it goes: stand close and jump it while it is still small */
export const sunRoller: BossScript = {
  every: [6.5, 5],
  matter: "fire",
  roar: "summon",
  hit: 16,
  beats: (phase) => {
    if (phase === 1) {
      return [rollOut(1.05)];
    }
    if (phase === 2) {
      return [rollOut(1, true), callHome(0.7, true)];
    }
    return [rollOut(0.9, true), callHome(0.6, true), highNoon(0.6)];
  },
};
