import type { MoveDef } from "../../../types/moves";
import { airMoves } from "../shared/air";
import { EXECUTE } from "../shared/execute";
import { lungeMoves } from "../shared/lunge";
import { RIPOSTE_MOVES } from "../shared/riposte";
import { stepMoves } from "../shared/steps";
import { thrustMoves } from "../shared/thrusts";
import { FINALE } from "./finale";
import { FLOURISH } from "./flourish";
import { DUELIST_STEPS } from "./steps";

export const DUELIST_TEMPO = 5;

export const DUELIST_MOVES: Readonly<Record<string, MoveDef>> = {
  ...thrustMoves(DUELIST_STEPS),
  ...lungeMoves({ name: "Lunge", reach: 1, most: DUELIST_TEMPO }),
  ...RIPOSTE_MOVES,
  ...stepMoves(),
  ...airMoves({ lungeWind: "lungeA", lungeStrike: "lungeB" }),
  execute: EXECUTE,
  flourish: FLOURISH,
  finale: FINALE,
};
