import { readPlaytestStart, readTrainingHero } from "../services/playtestStart";
import { STAGES } from "../stages";
import type { StageChoice, StageId } from "../types/campaign";
import { beginAdventure, startAdventureAt } from "./adventure";
import { resetRun } from "./run";
import { beginTraining } from "./training";

let choice: StageChoice = { stage: "prologue", hyper: false };

export const stageChoice = (): StageChoice => choice;

export function grantUnlocks(): void {}

export function startRun(banner: string, next: StageChoice = choice): void {
  choice = next;
  resetRun(banner);
  if (readTrainingHero() !== null) {
    beginTraining();
    return;
  }
  const asked = readPlaytestStart()?.stage;
  beginAdventure(asked && asked in STAGES ? (asked as StageId) : next.stage, next.hyper);
  startAdventureAt(1);
}
