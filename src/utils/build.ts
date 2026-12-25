import { PICK_TOOLS, TECHNIQUE_RANKS } from "../constants/growth";
import type { Build, PickToolKey } from "../types/build";
import type { CharacterDef } from "../types/character";

export function freshBuild(tools: Partial<Record<PickToolKey, number>> = {}): Build {
  return {
    techniques: {},
    ascension: null,
    banished: [],
    rerolls: PICK_TOOLS.rerolls + (tools.rerolls ?? 0),
    skips: PICK_TOOLS.skips + (tools.skips ?? 0),
    banishes: PICK_TOOLS.banishes + (tools.banishes ?? 0),
    chest: null,
  };
}

export function withTechnique(b: Build, id: string, rank: number): Build {
  return { ...b, techniques: { ...b.techniques, [id]: Math.min(TECHNIQUE_RANKS, rank) } };
}

export type StartBuild = Pick<Build, "techniques" | "ascension">;

export function parseStartBuild(text: string, c: CharacterDef): StartBuild {
  const techniques: Record<string, number> = {};
  let ascension: string | null = null;
  for (const part of text.split(",")) {
    const [id, value = ""] = part.trim().split(":");
    if (c.forms.ascensions.some((a) => a.id === id)) {
      ascension = id;
    } else if (c.forms.techniques.some((t) => t.id === id)) {
      techniques[id] = Math.min(TECHNIQUE_RANKS, Math.max(1, Math.floor(Number(value)) || 1));
    }
  }
  return { techniques, ascension };
}
