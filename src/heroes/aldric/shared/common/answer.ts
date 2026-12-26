import { heal, own, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import type { BlowAnswer, Landed, MoveRun } from "../../../../types/moves";

export interface AnswerState {
  answering: boolean;
}

export const freshAnswer = (): AnswerState => ({ answering: false });

const ANSWER = { opening: 1.8, heal: 0.04 } as const;

export function answered(answer: BlowAnswer): BlowAnswer {
  if (answer?.kind === "counter" && tech("al_answer") > 0) {
    hero.opening = Math.max(hero.opening, ANSWER.opening);
    own<AnswerState>().answering = true;
  }
  return answer;
}

export function answerLanded(hit: Landed): void {
  if (hit.crushed && own<AnswerState>().answering && tech("al_answer") > 1) {
    heal(ANSWER.heal);
  }
}

export function answerEnded(run: MoveRun): void {
  if (run.def.button === "heavy" && run.landed > 0) {
    own<AnswerState>().answering = false;
  }
}
