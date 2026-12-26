import { bookAt, doAt, downHeld, ghostAt, slam, start, strikeAround } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveDef, MoveRun } from "../../../types/moves";
import { airStabs, airTempo } from "./common";

const SWOOP_SHOCK = { radius: 28, power: 1.1 } as const;
const AIR_STABS_AT = 0.26;

export interface AirLook {
  lungeWind: string;
  lungeStrike: string;
}

export const airMoves = (look: AirLook): Record<string, MoveDef> => ({
  air1: {
    name: "Air thrust",
    button: "light",
    time: 0.3,
    link: 0.15,
    gravity: 0.3,
    steer: 0.6,
    lands: true,
    frames: [
      { at: 0, frame: "air1a", squash: [0.95, 1.05] },
      { at: 0.04, frame: "air1b", squash: [1.14, 0.92] },
    ],
    motion: [{ at: 0, until: 0.05, vy: -50 }],
    hits: [{ at: 0.06, until: 0.09, box: [-2, -30, 36, -10], power: 0.9, push: 30 }],
    cues: [bookAt(0.05, { book: "thrust", ahead: 20, up: 20, size: 38, life: 0.1 })],
  },
  air2: {
    name: "Falling thrust",
    button: "light",
    time: 0.34,
    link: 0.18,
    gravity: 0.35,
    steer: 0.6,
    lands: true,
    frames: [
      { at: 0, frame: "air1a", squash: [0.95, 1.05] },
      { at: 0.05, frame: "air1b", squash: [1.12, 0.92], angle: 22 },
    ],
    motion: [{ at: 0, until: 0.06, vy: -40 }],
    hits: [{ at: 0.07, until: 0.1, box: [-2, -22, 34, 8], power: 1.1, push: 40 }],
    cues: [bookAt(0.06, { book: "thrust", ahead: 18, up: 10, angle: -24, size: 38, life: 0.1 })],
  },
  airLunge: {
    name: "Air Lunge",
    button: "heavy",
    needs: "air",
    time: 0.46,
    cancel: 0.34,
    gravity: 0,
    through: true,
    frames: [
      { at: 0, frame: look.lungeWind, squash: [0.92, 1.06] },
      { at: 0.1, frame: look.lungeStrike, squash: [1.26, 0.86] },
    ],
    motion: [
      { at: 0, until: 0.1, vx: 0, vy: 0 },
      { at: 0.1, until: 0.26, vx: 460, vy: 0 },
      { at: 0.26, until: 0.34, vx: 80, vy: 0, settle: true },
    ],
    hits: [{ at: 0.11, until: 0.26, box: [-4, -30, 32, -6], power: 1.7, breaks: 1, push: 70 }],
    cues: [
      bookAt(0.1, { book: "thrust", ahead: 30, up: 18, size: 64, stretch: 1.7, life: 0.13 }),
      ...ghostAt(0.12, 0.17, 0.22),
      doAt(AIR_STABS_AT, airStabs),
    ],
  },
  swoop: {
    name: "Swoop",
    button: "heavy",
    needs: "air",
    time: 1,
    cancel: 1,
    lands: true,
    through: true,
    frames: [
      { at: 0, frame: "swoopA", squash: [0.94, 1.06] },
      { at: 0.1, frame: "swoopB", squash: [1.16, 0.88] },
    ],
    motion: [
      { at: 0, until: 0.08, vx: 0, vy: -40 },
      { at: 0.1, until: 1, vx: 230, vy: 380 },
    ],
    hits: [{ at: 0.1, until: 1, box: [-4, -22, 26, 10], power: 1.6, breaks: 1, push: 60 }],
    cues: ghostAt(0.12, 0.18, 0.24),
  },
});

export function swoopLands(run: MoveRun): void {
  if (run.id !== "swoop" || !hero.ground) {
    return;
  }
  strikeAround(
    hero.x + hero.face * 10,
    hero.y - 8,
    SWOOP_SHOCK.radius,
    { power: SWOOP_SHOCK.power, breaks: 1, push: 90 },
    { kind: "heavy", move: "swoop" },
  );
  slam(hero.x + hero.face * 10, hero.y, 40);
}

export const pressAirHeavy = (): boolean => (downHeld() ? start("swoop") : start("airLunge", { n: airTempo() }));
