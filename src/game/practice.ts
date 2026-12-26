import { ascend } from "../combat";
import { CHARACTERS } from "../heroes/roster";
import { loadHeroChoice } from "../services/heroChoice";
import { clearBonds } from "../store/bonds";
import type { FormId } from "../types/heroSheet";
import { beginForm } from "./formStart";
import { setJourney } from "./journey/state";
import { refreshProgress } from "./progress";
import { resetRun } from "./run";
import { hero, progress, setCharacter } from "./state";
import { beginTraining } from "./training";

const LEVEL = 12;

export interface PracticeChoice {
  hero: string;
  form: FormId;
}

let choice: PracticeChoice = { hero: "kael", form: "base" };

export function startPractice(next: PracticeChoice = choice): void {
  choice = next;
  const owner = CHARACTERS.find((c) => c.id === next.hero);
  if (owner) {
    setCharacter(owner);
  }
  resetRun("");
  clearBonds();
  setJourney(null);
  beginForm(next.form);
  progress.level = LEVEL;
  refreshProgress();
  Object.assign(hero, { hp: progress.stats.hp, energy: progress.stats.energy });
  ascend();
  beginTraining();
}

export function restoreHeroChoice(): void {
  const chosen = CHARACTERS.find((c) => c.id === loadHeroChoice());
  if (chosen) {
    setCharacter(chosen);
  }
}
