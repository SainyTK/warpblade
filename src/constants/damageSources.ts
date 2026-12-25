import type { HeroSource, SourceId } from "../types/build";
import type { BlowKind } from "../types/moves";

export const HERO_SOURCE_ORDER: readonly HeroSource[] = ["attacks", "heavies", "core", "skill", "burst", "executions"];

export const HERO_SOURCES: ReadonlySet<SourceId> = new Set<SourceId>(HERO_SOURCE_ORDER);

export const SOURCE_OF_BLOW: Readonly<Record<BlowKind, HeroSource>> = {
  light: "attacks",
  evade: "attacks",
  heavy: "heavies",
  core: "core",
  skill: "skill",
  burst: "burst",
  execute: "executions",
};

export const SOURCE_LABEL: Readonly<Record<HeroSource, string>> = {
  attacks: "Attacks",
  heavies: "Heavies",
  core: "Core",
  skill: "Skill",
  burst: "Burst",
  executions: "Executions",
};
