import { MASTER_DYES } from "../constants/masterDyes";
import { isPlaytestSession } from "../services/playtestStart";
import type { FormId } from "../types/heroSheet";
import type { MasterDye } from "../types/masterDye";
import type { MasteryGain } from "../types/mastery";
import { BASE_FORM } from "../utils/forms";
import { MASTERY_TOP, type MasteryRun, masteryEarned, masteryKey, rankOfPoints } from "../utils/mastery";
import { savedMastery, savedStartForms, saveMastery, saveStartForm } from "./meta";

export const MASTERY_SECRET = 2;
export const MASTERY_START = 3;
export const MASTERY_TECHNIQUE = 4;

export const masteryPoints = (heroId: string, formId: FormId): number =>
  savedMastery()[masteryKey(heroId, formId)] ?? 0;

export const masteryRank = (heroId: string, formId: FormId): number => rankOfPoints(masteryPoints(heroId, formId));

let wornSecrets: ReadonlySet<string> | null = null;

const reached = (heroId: string, formId: FormId, rank: number): boolean =>
  isPlaytestSession() || masteryRank(heroId, formId) >= rank;

export const secretOpen = (heroId: string, formId: FormId): boolean =>
  wornSecrets ? wornSecrets.has(masteryKey(heroId, formId)) : reached(heroId, formId, MASTERY_SECRET);

export const openSecrets = (): string[] =>
  Object.keys(savedMastery()).filter((key) => rankOfPoints(savedMastery()[key] ?? 0) >= MASTERY_SECRET);

export function wearSecrets(keys: readonly string[] | null): void {
  wornSecrets = keys ? new Set(keys) : null;
}

export const mayStartIn = (heroId: string, formId: FormId): boolean =>
  formId !== BASE_FORM && reached(heroId, formId, MASTERY_START);

export const startsWithTechnique = (heroId: string, formId: FormId): boolean =>
  formId !== BASE_FORM && reached(heroId, formId, MASTERY_TECHNIQUE);

export const mastered = (heroId: string, formId: FormId): boolean =>
  !isPlaytestSession() && masteryRank(heroId, formId) >= MASTERY_TOP;

/** the colours a class wears once it is mastered, or null while it wears its own */
export const masterDye = (heroId: string, formId: FormId): MasterDye | null =>
  mastered(heroId, formId) ? (MASTER_DYES[masteryKey(heroId, formId)] ?? null) : null;

export function startForm(heroId: string): FormId {
  const chosen = savedStartForms()[heroId];
  return chosen !== undefined && mayStartIn(heroId, chosen) ? chosen : BASE_FORM;
}

export function chooseStartForm(heroId: string, formId: FormId | null): void {
  if (formId !== null && !mayStartIn(heroId, formId)) {
    return;
  }
  saveStartForm(heroId, formId === BASE_FORM ? null : formId);
}

export function earnMastery(heroId: string, formId: FormId, run: MasteryRun): MasteryGain {
  const before = masteryPoints(heroId, formId);
  const gained = isPlaytestSession() ? 0 : masteryEarned(run);
  if (gained > 0) {
    saveMastery({ ...savedMastery(), [masteryKey(heroId, formId)]: before + gained });
  }
  return { hero: heroId, form: formId, gained, before, after: before + gained };
}
