import { HERO_SOURCES } from "../constants/damageSources";
import type { HeroSource, SourceId } from "../types/build";

export const isHeroSource = (id: SourceId): id is HeroSource => HERO_SOURCES.has(id);
