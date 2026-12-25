import { SPELL_ICONS } from "../../constants/spellIcons";
import { isArtSpell } from "../../game/arts";
import { character } from "../../game/state";
import type { DrillSpell } from "../../types/drill";

export const spellIcon = (spell: DrillSpell): string =>
  isArtSpell(spell) ? `art_${spell.id}` : (SPELL_ICONS[character.id]?.[spell.id] ?? character.sourceIcons.abilities);
