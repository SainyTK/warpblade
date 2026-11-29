import type { Build, Card, GrowthRules } from "../types/game";

export const cloneBuild = (build: Build): Build => ({
  ...build,
  skills: { ...build.skills },
  arts: { ...build.arts },
  mastery: { ...build.mastery },
  attunement: { ...build.attunement },
  evolved: [...build.evolved],
  banished: [...build.banished],
});

export function applyCard(build: Build, card: Card): void {
  const { type, id, level } = card;
  if (level === undefined) {
    return;
  }
  if (type === "skill") {
    build.skills[id] = level;
  } else if (type === "art") {
    build.arts[id] = level;
  } else if (type === "mastery") {
    build.mastery[id] = level;
  } else if (type === "charge") {
    build.chargeRank = level;
  } else if (type === "attunement") {
    build.attunement[id] = level;
  }
}

export function canGrow(build: Build, rules: GrowthRules, skillPool: number): boolean {
  const held = Object.values(build.skills);
  return held.length < Math.min(rules.skillSlots, skillPool) || held.some((level) => level < rules.skillMaxLevel);
}
