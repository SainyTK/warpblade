import { resetForm } from "../combat";
import { track } from "../services/analytics";
import { readPlaytestJob, readPlaytestStart, readTrainingHero } from "../services/playtestStart";
import { STAGES } from "../stages";
import { startRunAchievements } from "../store/achievements";
import { startForm, startsWithTechnique } from "../store/mastery";
import { foundTools, startRunUnlocks } from "../store/unlocks";
import type { PickToolKey } from "../types/build";
import type { StageChoice, StageId } from "../types/campaign";
import type { FormId } from "../types/heroSheet";
import { parseStartBuild } from "../utils/build";
import { BASE_FORM } from "../utils/forms";
import { xpToReach } from "../utils/progression";
import { beginAdventure, startAdventureAt } from "./adventure";
import { gainXp, learnTechnique, refreshGrowing, refreshProgress } from "./progress";
import { resetRun } from "./run";
import { character, hero, progress, rng } from "./state";
import { beginTraining } from "./training";

let choice: StageChoice = { stage: "prologue", hyper: false };

export const stageChoice = (): StageChoice => choice;

function runForm(): FormId {
  const asked = readPlaytestJob();
  if (asked !== null && character.forms.classes.some((f) => f.id === asked)) {
    return asked;
  }
  return readTrainingHero() === null ? startForm(character.id) : BASE_FORM;
}

const playtestStage = (asked: string | null, fallback: StageId): StageId =>
  asked && asked in STAGES ? (asked as StageId) : fallback;

export function grantTools(tools: Partial<Record<PickToolKey, number>>): void {
  const b = progress.build;
  progress.build = {
    ...b,
    rerolls: b.rerolls + (tools.rerolls ?? 0),
    skips: b.skips + (tools.skips ?? 0),
    banishes: b.banishes + (tools.banishes ?? 0),
  };
}

function startClassTechnique(formId: FormId): void {
  const own = character.forms.techniques.filter((t) => t.form === formId && !t.secret);
  if (own.length && startsWithTechnique(character.id, formId)) {
    learnTechnique(rng.pick(own).id, 1);
  }
}

export function beginForm(formId: FormId): void {
  resetForm(formId);
  refreshProgress();
  hero.hp = progress.stats.hp;
  startClassTechnique(formId);
}

export function startRun(banner: string, next: StageChoice = choice): void {
  choice = next;
  resetRun(banner);
  beginForm(runForm());
  if (readTrainingHero() !== null) {
    beginTraining();
    return;
  }
  startRunAchievements();
  startRunUnlocks();
  track("run_start", { hero: character.id, coop: false, stage: next.stage, hyper: next.hyper ? 1 : 0 });
  const playtest = readPlaytestStart();
  beginAdventure(playtestStage(playtest?.stage ?? null, next.stage), next.hyper);
  grantTools(foundTools());
  startAdventureAt(playtest?.section ?? 1);
  if (!playtest) {
    return;
  }
  if (playtest.level > progress.level) {
    gainXp(xpToReach(playtest.level) - xpToReach(progress.level) - progress.xp);
  }
  if (playtest.build) {
    const start = parseStartBuild(playtest.build, character);
    progress.build = { ...progress.build, ...start, techniques: { ...progress.build.techniques, ...start.techniques } };
    refreshGrowing();
  }
}
