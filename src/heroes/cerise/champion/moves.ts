import type { MoveDef } from "../../../types/moves";
import { airMoves } from "../shared/air";
import { EXECUTE } from "../shared/execute";
import { lungeMove, lungeMoves } from "../shared/lunge";
import { RIPOSTE_MOVES } from "../shared/riposte";
import { stepMoves } from "../shared/steps";
import { type ThrustStep, thrustMoves } from "../shared/thrusts";
import { CHALLENGE } from "./challenge";
import { LAST_DUEL } from "./lastDuel";

export const CHAMPION_TEMPO = 5;

export const MEASURE: readonly ThrustStep[] = [
  {
    key: "measure1",
    name: "Thrust",
    wind: "measure1a",
    strike: "measure1b",
    glint: 0.15,
    reach: 32,
    up: 20,
    power: 1,
    push: 20,
  },
  {
    key: "measure2",
    name: "Dagger thrust",
    wind: "measure2a",
    strike: "measure2b",
    glint: 0.15,
    reach: 24,
    up: 18,
    power: 0.9,
    push: 15,
  },
  {
    key: "measure3",
    name: "Bind",
    wind: "measure3a",
    strike: "measure3b",
    glint: 0.15,
    reach: 34,
    up: 24,
    tilt: 8,
    power: 1.1,
    push: 20,
  },
  {
    key: "measure4",
    name: "Measured thrust",
    wind: "measure4a",
    strike: "measure4b",
    glint: 0.17,
    reach: 42,
    up: 18,
    power: 1.5,
    push: 70,
  },
];

const LUNGE = { name: "Lunge", reach: 1, most: CHAMPION_TEMPO } as const;

export const CHAMPION_MOVES: Readonly<Record<string, MoveDef>> = {
  ...thrustMoves(MEASURE),
  ...lungeMoves(LUNGE),
  lungeFar: lungeMove({ ...LUNGE, reach: 2 }),
  lungeFarther: lungeMove({ ...LUNGE, reach: 3 }),
  ...RIPOSTE_MOVES,
  ...stepMoves(),
  ...airMoves({ lungeWind: "lungeA", lungeStrike: "airLunge" }),
  name: {
    name: "Name a Rival",
    button: "core",
    time: 0.3,
    cancel: 0.18,
    always: true,
    frames: [{ at: 0, frame: "nameRival", squash: [1.06, 0.95] }],
  },
  execute: EXECUTE,
  challenge: CHALLENGE,
  lastDuel: LAST_DUEL,
};
