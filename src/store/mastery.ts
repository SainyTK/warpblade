import { GRAND_DYES } from "../constants/grandDyes";
import { MASTER_DYES } from "../constants/masterDyes";
import { isPlaytestSession } from "../services/playtestStart";
import type { FormId } from "../types/heroSheet";
import type { MasterDye } from "../types/masterDye";
import type { MasteryGain } from "../types/mastery";
import { BASE_FORM } from "../utils/forms";
import { type MasteryRun, masteryEarned, masteryKey, rankOfPoints } from "../utils/mastery";
import { runRates, saveColours, savedColours, savedMastery, savedStartForms, saveMastery, saveStartForm } from "./meta";

export const MASTERY_SECRET = 2;
export const MASTERY_DEEP = 6;
export const MASTERY_START = 3;
export const MASTERY_TECHNIQUE = 4;
export const MASTERY_COLOURS = 5;
export const MASTERY_REROLL = 7;
export const MASTERY_GRAND = 8;
export const MASTERY_RANK_TWO = 9;

export const masteryPoints = (heroId: string, formId: FormId): number =>
  savedMastery()[masteryKey(heroId, formId)] ?? 0;

export const masteryRank = (heroId: string, formId: FormId): number => rankOfPoints(masteryPoints(heroId, formId));

let wornSecrets: ReadonlySet<string> | null = null;

const reached = (heroId: string, formId: FormId, rank: number): boolean =>
  isPlaytestSession() || masteryRank(heroId, formId) >= rank;

export const secretOpen = (heroId: string, formId: FormId): boolean =>
  wornSecrets ? wornSecrets.has(masteryKey(heroId, formId)) : reached(heroId, formId, MASTERY_SECRET);

export const deepOpen = (heroId: string, formId: FormId): boolean =>
  wornSecrets ? wornSecrets.has(deepKey(heroId, formId)) : reached(heroId, formId, MASTERY_DEEP);

const DEEP = "#deep";
const deepKey = (heroId: string, formId: FormId): string => `${masteryKey(heroId, formId)}${DEEP}`;

export const openSecrets = (): string[] =>
  Object.entries(savedMastery()).flatMap(([key, points]) => [
    ...(rankOfPoints(points) >= MASTERY_SECRET ? [key] : []),
    ...(rankOfPoints(points) >= MASTERY_DEEP ? [`${key}${DEEP}`] : []),
  ]);

export function wearSecrets(keys: readonly string[] | null): void {
  wornSecrets = keys ? new Set(keys) : null;
}

export const mayStartIn = (heroId: string, formId: FormId): boolean =>
  formId !== BASE_FORM && reached(heroId, formId, MASTERY_START);

export const startsWithTechnique = (heroId: string, formId: FormId): boolean =>
  formId !== BASE_FORM && reached(heroId, formId, MASTERY_TECHNIQUE);

export const techniqueStartRank = (heroId: string, formId: FormId): number =>
  reached(heroId, formId, MASTERY_RANK_TWO) ? 2 : 1;

export const masteryRerolls = (heroId: string, formId: FormId): number =>
  formId !== BASE_FORM && reached(heroId, formId, MASTERY_REROLL) ? 1 : 0;

export const mastered = (heroId: string, formId: FormId): boolean =>
  !isPlaytestSession() && masteryRank(heroId, formId) >= MASTERY_COLOURS;

export type Colours = "first" | "master" | "grand";

export function coloursOpen(heroId: string, formId: FormId): readonly Colours[] {
  const rank = isPlaytestSession() ? 1 : masteryRank(heroId, formId);
  return [
    "first",
    ...(rank >= MASTERY_COLOURS ? (["master"] as const) : []),
    ...(rank >= MASTERY_GRAND ? (["grand"] as const) : []),
  ];
}

export function wornColours(heroId: string, formId: FormId): Colours {
  const open = coloursOpen(heroId, formId);
  const chosen = savedColours()[masteryKey(heroId, formId)];
  return open.find((colours) => colours === chosen) ?? open[open.length - 1];
}

export function wearColours(heroId: string, formId: FormId, colours: Colours): void {
  if (coloursOpen(heroId, formId).includes(colours)) {
    saveColours(masteryKey(heroId, formId), colours);
  }
}

export function masterDye(heroId: string, formId: FormId): MasterDye | null {
  const worn = wornColours(heroId, formId);
  const dyes = worn === "grand" ? GRAND_DYES : MASTER_DYES;
  return worn === "first" ? null : (dyes[masteryKey(heroId, formId)] ?? null);
}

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
  const gained = isPlaytestSession() ? 0 : Math.round(masteryEarned(run) * runRates().mastery);
  if (gained > 0) {
    saveMastery({ ...savedMastery(), [masteryKey(heroId, formId)]: before + gained });
  }
  return { hero: heroId, form: formId, gained, before, after: before + gained };
}
