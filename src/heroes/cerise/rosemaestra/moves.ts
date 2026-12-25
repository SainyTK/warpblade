import type { MoveDef } from "../../../types/moves";
import { airMoves } from "../shared/air";
import { EXECUTE } from "../shared/execute";
import { lungeMoves } from "../shared/lunge";
import { RIPOSTE_MOVES } from "../shared/riposte";
import { stepMoves } from "../shared/steps";
import { type ThrustStep, thrustMoves } from "../shared/thrusts";
import { grandFinale } from "./grandFinale";
import { OVERTURE } from "./overture";

export const MAESTRA_TEMPO = 8;

export const WALTZ: readonly ThrustStep[] = [
  {
    key: "waltz1",
    name: "Thrust",
    wind: "waltz1a",
    strike: "waltz1b",
    glint: 0.1,
    reach: 30,
    up: 20,
    power: 0.85,
    push: 20,
  },
  {
    key: "waltz2",
    name: "Second thrust",
    wind: "waltz2a",
    strike: "waltz2b",
    glint: 0.1,
    reach: 30,
    up: 24,
    tilt: 10,
    power: 0.85,
    push: 20,
  },
  {
    key: "turn",
    name: "Turn",
    wind: "turnA",
    strike: "turnB",
    glint: 0.18,
    reach: 30,
    up: 16,
    power: 1.1,
    push: 45,
    turn: true,
  },
];

const PETAL_PASS = [{ at: 0.02, until: 0.18, box: [-8, -32, 22, 0] as const, power: 0.3, push: 0 }];

export const MAESTRA_MOVES: Readonly<Record<string, MoveDef>> = {
  ...thrustMoves(WALTZ),
  ...lungeMoves({ name: "Lunge", reach: 1, most: MAESTRA_TEMPO }),
  ...RIPOSTE_MOVES,
  ...stepMoves(PETAL_PASS),
  ...airMoves({ lungeWind: "airLungeA", lungeStrike: "airLungeB" }),
  execute: EXECUTE,
  overture: OVERTURE,
  grandFinale: grandFinale(MAESTRA_TEMPO),
};
