import { drillSession, usesDrill } from "../../drill";
import { selectedSlot } from "../../game/hero/abilityBar";
import { heroCode } from "../../game/hero/kits";
import { character } from "../../game/state";
import type { Color } from "../../types/color";
import type { DrillProfile } from "../../types/drill";

/** what the cast and cycle buttons show: the hero and their selected ability on I */
export interface TouchSelection {
  hero: string;
  ability: string;
}

export function touchSelection(
  profile: DrillProfile | undefined = usesDrill() ? drillSession()?.profile : undefined,
): TouchSelection {
  if (profile) {
    const selected = usesDrill() ? drillSession()?.fighter.spellBook.selected.id : undefined;
    const own = profile.spells.find(({ id }) => id === selected) ?? profile.spells[0];
    return { hero: character.id, ability: own.id };
  }
  return { hero: character.id, ability: selectedSlot()?.id ?? "" };
}

/** a key that changes whenever the selection does */
export const selectionKey = (s: TouchSelection): string => `${s.hero}:${s.ability}`;

/** the rim colour of buttons without an accent of their own: the hero's colour for the selected ability */
export const selectionTint = (s: TouchSelection): Color =>
  (usesDrill() ? drillSession()?.fighter.spellBook.selected.color : undefined) ?? heroCode().touch.tint(s.ability);
