import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { bothSides, heroSpot, spot, tilesAt } from "../aims";

const BRIDGE = { count: 7, width: 27 } as const;

function boltBeats(winds: readonly number[]): ScriptBeat[] {
  let center: number | null = null;
  return winds.map((wind, i) => ({
    wind,
    hold: 0.15,
    poses: ["wind", "lunge"],
    aim: () => {
      center ??= heroSpot(BRIDGE.width);
      return { zones: tilesAt(center, { ...BRIDGE, odd: i % 2 ? 0 : 1 }) };
    },
  }));
}

/** bolts strike every second stretch of the bridge, then the ones between: step across, and step back */
export const stormCaptain: BossScript = {
  every: [6.5, 5],
  matter: "bolt",
  roar: "wind",
  hit: 16,
  beats: (phase) => boltBeats(phase === 1 ? [0.95, 0.75] : [0.85, 0.6, 0.6, 0.6]),
};

const plunge = (wind: number, height: number): ScriptBeat => ({
  wind,
  hold: 0.15,
  poses: ["dive", "lunge"],
  leap: { seconds: 0.36, height, pose: "lunge" },
  aim: () => {
    const x = heroSpot(26);
    return { leapTo: x, zones: [spot(x, 26)] };
  },
});

const crash = (wind: number, height: number): ScriptBeat => ({
  ...plunge(wind, height),
  hold: 0.3,
  aim: () => {
    const x = heroSpot(26);
    return {
      leapTo: x,
      zones: [spot(x, 30), ...bothSides(x, { near: 32, far: 104, shape: "low", delay: 0.1, ripple: 0.35 })],
    };
  },
});

/** drops out of the sky on the lit floor: leave it, hop the shock, and its talons are caught in the stone */
export const tempestRoc: BossScript = {
  every: [7, 5.5],
  matter: "storm",
  roar: "blink",
  hit: 19,
  beats: (phase) => {
    if (phase === 1) return [crash(1.1, 16)];
    if (phase === 2) return [plunge(1, 16), crash(0.8, 60)];
    return [plunge(0.95, 16), plunge(0.7, 50), crash(0.8, 60)];
  },
};
