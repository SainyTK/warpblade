import type { CharacterDef } from "../types/character";
import type { AscensionDef, FormDef, TechniqueDef } from "../types/form";
import type { FormId } from "../types/heroSheet";

export const BASE_FORM: FormId = "base";

export const formsOf = (c: CharacterDef): readonly FormDef[] => [c.forms.base, ...c.forms.classes];

export function formOf(c: CharacterDef, id: FormId): FormDef {
  return c.forms.classes.find((f) => f.id === id) ?? c.forms.base;
}

export const sheetId = (c: CharacterDef, id: FormId): string => `${c.id}/${id}`;

export const techniquesOf = (c: CharacterDef, id: FormId): readonly TechniqueDef[] =>
  c.forms.techniques.filter((t) => (t.form === undefined || t.form === id) && !t.not?.includes(id));

export const ascensionsOf = (c: CharacterDef, id: FormId): readonly AscensionDef[] =>
  c.forms.ascensions.filter((a) => a.form === id);
