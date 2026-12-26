import { track } from "../services/analytics";
import { readPlaytestJob, readPlaytestStart, readTrainingHero } from "../services/playtestStart";
import { fixStageSeed } from "../services/stageSeed";
import { STAGES } from "../stages";
import { startRunAchievements } from "../store/achievements";
import { clearBonds, swearVows } from "../store/bonds";
import { masteryRerolls, startForm } from "../store/mastery";
import { foundTools, startRunUnlocks } from "../store/unlocks";
import type { StageChoice, StageId } from "../types/campaign";
import type { FormId } from "../types/heroSheet";
import { parseStartBuild } from "../utils/build";
import { dailySeed } from "../utils/daily";
import { BASE_FORM } from "../utils/forms";
import { xpToReach } from "../utils/progression";
import { beginAdventure, startAdventureAt } from "./adventure";
import { beginForm, grantTools } from "./formStart";
import { setJourney } from "./journey/state";
import { gainXp, refreshGrowing } from "./progress";
import { resetRun } from "./run";
import { character, progress, rng } from "./state";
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

export const openingStage = (next: StageChoice): StageId =>
  playtestStage(readPlaytestStart()?.stage ?? null, next.stage);

function seedDaily(key: string): void {
  const seed = dailySeed(key);
  fixStageSeed(seed);
  rng.reseed(seed);
}

export function startRun(banner: string, next: StageChoice = choice): void {
  choice = next;
  resetRun(banner);
  setJourney(null);
  clearBonds();
  swearVows(next.vows ?? []);
  if (next.daily) seedDaily(next.daily);
  else fixStageSeed(null);
  beginForm(runForm());
  if (readTrainingHero() !== null) {
    beginTraining();
    return;
  }
  startRunAchievements();
  startRunUnlocks();
  track("run_start", { hero: character.id, coop: false, stage: next.stage, hyper: next.hyper ? 1 : 0 });
  const playtest = readPlaytestStart();
  beginAdventure(openingStage(next), next.hyper);
  grantTools(foundTools());
  grantTools({ rerolls: masteryRerolls(character.id, runForm()) });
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
