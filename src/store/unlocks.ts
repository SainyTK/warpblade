import { heroUnlockId, hyperUnlockId, itemUnlockId, stageUnlockId, UNLOCKS } from "../constants/unlocks";
import { isPlaytestSession } from "../services/playtestStart";
import type { PickToolKey } from "../types/build";
import type { StageId } from "../types/campaign";
import type { Discovery, GoalStep, UnlockDef, UnlockState } from "../types/unlock";
import { goalProgress, isMet } from "../utils/achievements";
import { closestSteps } from "../utils/unlocks";
import { goalSource, onFeat } from "./achievements";
import { bank, onMetaChange, savedUnlocks, saveUnlocks, spendCoins } from "./meta";

let found = new Set(savedUnlocks());
let sinceRunStart: Discovery[] = [];
let haveAtRunStart = new Map<string, number>();
const listeners = new Set<(d: Discovery) => void>();

export const isFound = (id: string): boolean => isPlaytestSession() || found.has(id);
export const unlockedThisRun = (): readonly Discovery[] => sinceRunStart;

const unlockById = (id: string): UnlockDef | undefined => UNLOCKS.find((u) => u.id === id);

function discover(d: Discovery): void {
  sinceRunStart = [...sinceRunStart, d];
  for (const listener of listeners) listener(d);
}

export function onDiscovery(listener: (d: Discovery) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const heroUnlock = (hero: string): UnlockDef | undefined => unlockById(heroUnlockId(hero));

export function heroUnlocked(hero: string): boolean {
  const def = heroUnlock(hero);
  return !def || isFound(def.id);
}

export function unlockState(def: UnlockDef): UnlockState {
  if (isFound(def.id)) return "found";
  if (def.price === undefined) return "locked";
  return isMet(def, goalSource()) ? "forSale" : "locked";
}

export const unlockProgress = (def: UnlockDef): { have: number; need: number } => goalProgress(def, goalSource());

export function buyUnlock(id: string): boolean {
  const def = unlockById(id);
  if (!def || def.price === undefined || unlockState(def) !== "forSale" || def.price > bank()) return false;
  found = new Set([...found, def.id]);
  if (!spendCoins(def.price)) {
    found.delete(def.id);
    return false;
  }
  saveUnlocks([def.id]);
  return true;
}

export function isStageOpen(stage: StageId): boolean {
  const def = unlockById(stageUnlockId(stage));
  return !def || isFound(def.id);
}

export const hyperUnlock = (stage: StageId): UnlockDef | undefined => unlockById(hyperUnlockId(stage));

export const itemUnlock = (item: string): UnlockDef | undefined => unlockById(itemUnlockId(item));
export const itemShown = (item: string): boolean => isFound(itemUnlockId(item));

export const forSale = (kind: UnlockDef["reward"]["kind"]): UnlockDef[] =>
  UNLOCKS.filter((u) => u.reward.kind === kind && unlockState(u) === "forSale");

export function foundTools(): Partial<Record<PickToolKey, number>> {
  const tools: Partial<Record<PickToolKey, number>> = {};
  for (const u of UNLOCKS)
    if (u.reward.kind === "pickTool" && isFound(u.id))
      tools[u.reward.tool] = (tools[u.reward.tool] ?? 0) + u.reward.amount;
  return tools;
}

const pending = (): UnlockDef[] => UNLOCKS.filter((u) => !isFound(u.id));

export function startRunUnlocks(): void {
  sinceRunStart = [];
  const src = goalSource();
  haveAtRunStart = new Map(pending().map((u) => [u.id, goalProgress(u, src).have]));
}

export function closestGoals(count: number): GoalStep[] {
  const src = goalSource();
  const open = pending().filter((u) => !u.secret && !(u.price !== undefined && isMet(u, src)));
  return closestSteps(open, src, haveAtRunStart, count);
}

let announced = new Set(UNLOCKS.filter((u) => u.price !== undefined && isMet(u, goalSource())).map((u) => u.id));
let checking = false;

function check(): void {
  if (isPlaytestSession() || checking) return;
  checking = true;
  const src = goalSource();
  const open = pending();
  const free = open.filter((u) => u.price === undefined && isMet(u, src));
  const sale = open.filter((u) => u.price !== undefined && !announced.has(u.id) && isMet(u, src));
  const ids = free.map((u) => u.id);
  announced = new Set([...announced, ...sale.map((u) => u.id)]);
  if (ids.length) {
    found = new Set([...found, ...ids]);
    saveUnlocks(ids);
  }
  for (const unlock of free) discover({ unlock, forSale: false });
  for (const unlock of sale) discover({ unlock, forSale: true });
  checking = false;
  if (ids.length) check();
}
onFeat(check);
onMetaChange(check);
check();
