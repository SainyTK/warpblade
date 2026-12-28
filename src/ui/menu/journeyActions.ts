import {
  chooseDoor,
  currentJourney,
  goDeeper,
  goHome,
  resumeExpedition,
  startExpedition,
  startLords,
} from "../../game/journey";
import { endJourney } from "../../game/runEnd";
import { prepareStage } from "../../scene/prepareStage";
import { STAGES } from "../../stages";
import type { StageId } from "../../types/campaign";
import type { EnemyType } from "../../types/enemy";
import { leaveMenu } from "./menuActions";
import { openMenu, showScreen } from "./menuState";
import { prepareRun } from "./prepareRun";

let entering = false;

async function whileEntering(act: () => Promise<void>): Promise<void> {
  if (entering) {
    return;
  }
  entering = true;
  document.body.dataset.entering = "";
  try {
    await act();
  } finally {
    entering = false;
    delete document.body.dataset.entering;
  }
}

const stageOf = (boss: EnemyType): StageId | undefined =>
  Object.values(STAGES).find((stage) => stage.boss === boss)?.id;

function prepareLords(): void {
  const lords = currentJourney()?.lords ?? [];
  const stages = lords.flatMap((boss) => stageOf(boss) ?? []);
  void stages.reduce((before, stage) => before.then(() => prepareStage(stage)), Promise.resolve());
}

export function beginExpedition(): void {
  startExpedition();
  openMenu("title", "journey");
}

export function beginLords(): void {
  startLords();
  prepareLords();
  leaveMenu();
}

export function continueExpedition(): void {
  if (resumeExpedition()) {
    openMenu("title", "journey");
    return;
  }
  showScreen("journeys");
}

export const takeDoor = (index: number): Promise<void> =>
  whileEntering(async () => {
    const door = currentJourney()?.doors[index];
    if (!door) {
      return;
    }
    await prepareRun(door.stage);
    chooseDoor(index);
    leaveMenu();
  });

export function pressOn(): void {
  goDeeper();
  showScreen("journey");
}

export function endHere(): void {
  goHome();
  endJourney();
}
