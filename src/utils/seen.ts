import type { CharacterDef } from "../types/character";
import { masteryKey } from "./mastery";

export const formSeenId = (hero: string, form: string): string => `class:${masteryKey(hero, form)}`;
export const techniqueSeenId = (id: string): string => `tech:${id}`;
export const ascensionSeenId = (id: string): string => `asc:${id}`;

export const seenIdsOf = (c: CharacterDef): string[] => [
  ...c.forms.classes.map((f) => formSeenId(c.id, f.id)),
  ...c.forms.techniques.map((t) => techniqueSeenId(t.id)),
  ...c.forms.ascensions.map((a) => ascensionSeenId(a.id)),
];

export const masteryKeysOf = (c: CharacterDef): string[] =>
  [c.forms.base, ...c.forms.classes].map((f) => masteryKey(c.id, f.id));

export const pactSeenId = (pact: string): string => `pact:${pact}`;
