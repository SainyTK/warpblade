import { SOURCE_LABEL } from "../../constants/damageSources";
import { CHARACTERS } from "../../heroes/roster";
import type { HeroSource } from "../../types/build";
import type { TechniqueMove } from "../../types/form";
import type { RunReport, SourceResult } from "../../types/run";
import { formOf } from "../../utils/forms";
import { isHeroSource } from "../../utils/sources";
import { buttonGlyphUrl } from "../buttonGlyph";

const SOURCE_GLYPH: Readonly<Record<HeroSource, TechniqueMove>> = {
  attacks: "light",
  heavies: "heavy",
  core: "core",
  skill: "skill",
  burst: "burst",
  executions: "all",
};

export const sourceName = (s: SourceResult): string => (isHeroSource(s.id) ? SOURCE_LABEL[s.id] : s.id);

export function sourceIconUrl(s: SourceResult, report: RunReport): string {
  const hero = CHARACTERS.find((c) => c.id === report.hero) ?? CHARACTERS[0];
  const accent = formOf(hero, report.form).look.accent;
  return buttonGlyphUrl(isHeroSource(s.id) ? SOURCE_GLYPH[s.id] : "all", accent);
}
