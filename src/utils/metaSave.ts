import type { ArmoryItem, MetaSave } from "../types/armory";
import { priceOfAll } from "./armory";
import { count, isRecord } from "./saveFields";
import { emptyTracked, parseTracked } from "./trackedStats";

const emptyMeta = (): MetaSave => ({
  coins: 0,
  owned: {},
  spentOnOwned: 0,
  switchedOff: [],
  achievements: [],
  tracked: emptyTracked(),
  unlocks: [],
  seen: [],
  mastery: {},
  startForms: {},
  colours: {},
});

const knownIds = (raw: unknown, known: readonly string[]): string[] =>
  Array.isArray(raw) ? [...new Set(known)].filter((id) => raw.includes(id)) : [];

export interface KnownIds {
  achievements: readonly string[];
  unlocks: readonly string[];
  seen: readonly string[];
  masteryKeys: readonly string[];
  heroUnlockId: (hero: string) => string;
}

function knownPoints(raw: unknown, keys: readonly string[]): Record<string, number> {
  const saved = isRecord(raw) ? raw : {};
  const kept: Record<string, number> = {};
  for (const key of keys) {
    if (count(saved[key])) {
      kept[key] = count(saved[key]);
    }
  }
  return kept;
}

function startForms(raw: unknown, mastery: readonly string[]): Record<string, string> {
  const saved = isRecord(raw) ? raw : {};
  const kept: Record<string, string> = {};
  for (const [hero, form] of Object.entries(saved)) {
    if (typeof form === "string" && mastery.includes(`${hero}/${form}`)) {
      kept[hero] = form;
    }
  }
  return kept;
}

function knownTexts(raw: unknown, keys: readonly string[]): Record<string, string> {
  const saved = isRecord(raw) ? raw : {};
  return Object.fromEntries(keys.flatMap((key) => (typeof saved[key] === "string" ? [[key, saved[key]]] : [])));
}

function ownedLevels(raw: unknown, items: readonly ArmoryItem[]): Record<string, number> {
  const saved = isRecord(raw) ? raw : {};
  const owned: Record<string, number> = {};
  for (const item of items) {
    const level = Math.min(item.levels, count(saved[item.id]));
    if (level) owned[item.id] = level;
  }
  return owned;
}

function unlockIds(raw: Record<string, unknown>, known: KnownIds): string[] {
  const heroesBought = Array.isArray(raw.heroes) ? raw.heroes.map((hero) => known.heroUnlockId(String(hero))) : [];
  const saved = Array.isArray(raw.unlocks) ? [...raw.unlocks, ...heroesBought] : heroesBought;
  return knownIds(saved, known.unlocks);
}

export function parseMeta(raw: unknown, items: readonly ArmoryItem[], known: KnownIds): MetaSave {
  if (!isRecord(raw)) return emptyMeta();
  const owned = ownedLevels(raw.owned, items);
  const spentOnOwned = "spentOnOwned" in raw ? count(raw.spentOnOwned) : priceOfAll(items, owned);
  return {
    coins: count(raw.coins),
    owned,
    spentOnOwned,
    switchedOff: knownIds(raw.switchedOff, Object.keys(owned)),
    achievements: knownIds(raw.achievements, known.achievements),
    tracked: parseTracked(raw.tracked),
    unlocks: unlockIds(raw, known),
    seen: knownIds(raw.seen, known.seen),
    mastery: knownPoints(raw.mastery, known.masteryKeys),
    startForms: startForms(raw.startForms, known.masteryKeys),
    colours: knownTexts(raw.colours, known.masteryKeys),
  };
}
