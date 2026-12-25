import { character, hero, progress } from "../game/state";
import { heroModule } from "../heroes/registry";
import type { FormDef } from "../types/form";
import type { FormId } from "../types/heroSheet";
import type { HeroKit } from "../types/kit";
import type { VfxRamp } from "../types/stageView";
import { formOf } from "../utils/forms";
import { own, setOwn } from "./own";

export const kit = (): HeroKit => heroModule(character.id).kits[hero.form];

export const form = (): FormDef => formOf(character, hero.form);

export const formRamp = (): VfxRamp => form().look.ramp;

/** a technique's rank in this run: 0 when it is not held */
export const tech = (id: string): number => progress.build.techniques[id] ?? 0;

export const ascended = (id: string): boolean => progress.build.ascension === id;

/** the hero carries this class from now on: its kit's own state is added to what they already have */
export function wearForm(id: FormId): void {
  const carried = own();
  hero.form = id;
  hero.run = null;
  setOwn({ ...kit().own(), ...carried });
}

export function resetForm(id: FormId): void {
  hero.form = id;
  setOwn(kit().own());
}
