import { resetForm } from "../combat";
import { STAGE_WAVES } from "../constants/waves";
import { track } from "../services/analytics";
import { isPlaytestSession, readPlaytestJob, readPlaytestStart, readTrainingHero } from "../services/playtestStart";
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
import { beginAdventure, isAdventure, startAdventureAt } from "./adventure";
import { gainXp, learnTechnique, openPicks, refreshGrowing, refreshProgress } from "./progress";
import { resetRun } from "./run";
import { character, game, hero, progress, rng } from "./state";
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
  if (playtest?.section || playtest?.stage || (!playtest?.wave && !isPlaytestSession())) {
    beginAdventure(playtestStage(playtest?.stage ?? null, next.stage), next.hyper);
    grantTools(foundTools());
    startAdventureAt(playtest?.section ?? 1);
  } else if (playtest?.wave) {
    game.wave = Math.min(playtest.wave, STAGE_WAVES) - 1;
  }
  if (!playtest) {
    return;
  }
  const arena = !isAdventure();
  if (playtest.level > progress.level) {
    gainXp(xpToReach(playtest.level, arena) - xpToReach(progress.level, arena) - progress.xp);
  }
  if (playtest.build) {
    const start = parseStartBuild(playtest.build, character);
    progress.build = { ...progress.build, ...start, techniques: { ...progress.build.techniques, ...start.techniques } };
    refreshGrowing();
  }
  if (!isAdventure()) {
    openPicks();
  }
}
