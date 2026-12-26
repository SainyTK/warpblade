import { clearPresses, releaseAll } from "../../game/input";
import { setJourney } from "../../game/journey/state";
import { restoreHeroChoice, startPractice } from "../../game/practice";
import { resetRun } from "../../game/run";
import { openingStage, startRun } from "../../game/startRun";
import { game, hero } from "../../game/state";
import { prepareStage } from "../../scene/prepareStage";
import { forgetJourney } from "../../services/journeyStorage";
import { clearBonds } from "../../store/bonds";
import { inRoom } from "../../store/coop";
import { endingIsFresh, endingSeen } from "../../store/ending";
import type { StageChoice } from "../../types/campaign";
import { byId } from "../dom";
import { closeMenu, isMenuOpen, openMenu, showScreen } from "./menuState";

const canvas = byId<HTMLCanvasElement>("game");

/** back to the game; keys held or pressed in the menu do nothing there */
export function leaveMenu(): void {
  releaseAll();
  clearPresses();
  closeMenu();
  canvas.focus({ preventScroll: true });
}
export function startGame(): void {
  startRun("");
  leaveMenu();
}

let entering = false;

export async function startStage(choice: StageChoice): Promise<void> {
  if (entering) return;
  entering = true;
  document.body.dataset.entering = "";
  try {
    await prepareStage(openingStage(choice));
    startRun("", choice);
    leaveMenu();
  } finally {
    entering = false;
    delete document.body.dataset.entering;
  }
}
export function restartRun(): void {
  startRun("Run restarted");
  leaveMenu();
}
export function leaveEnding(): void {
  const next = endingIsFresh() ? "result" : "codex";
  endingSeen();
  showScreen(next);
}
/** end the run and go back to the start menu, with Kael standing fresh behind it */
export function startPracticeAgain(): void {
  startPractice();
  leaveMenu();
}

export function quitRun(): void {
  forgetJourney();
  setJourney(null);
  clearBonds();
  resetRun("");
  restoreHeroChoice();
  hero.inv = 0;
  openMenu("title");
}
/**
 * freeze the game under the pause menu; in solo play a level-up pick already holds the game and is never paused over.
 * A room plays on under the menu, and its players may still pause while anyone picks, to leave the room
 */
export function pauseGame(): void {
  if (isMenuOpen() || (game.mode === "pick" && !inRoom())) return;
  releaseAll();
  openMenu("pause");
}
