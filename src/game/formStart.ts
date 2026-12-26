import { resetForm } from "../combat";
import { startsWithTechnique, techniqueStartRank } from "../store/mastery";
import { runRates } from "../store/meta";
import type { PickToolKey } from "../types/build";
import type { FormId } from "../types/heroSheet";
import { learnTechnique, refreshProgress } from "./progress";
import { character, hero, progress, rng } from "./state";

export function grantTools(tools: Partial<Record<PickToolKey, number>>): void {
  const b = progress.build;
  progress.build = {
    ...b,
    rerolls: b.rerolls + (tools.rerolls ?? 0),
    skips: b.skips + (tools.skips ?? 0),
    banishes: b.banishes + (tools.banishes ?? 0),
  };
}

function startClassTechnique(formId: FormId): void {
  const own = character.forms.techniques.filter((t) => t.form === formId && !t.secret && !t.needs);
  if (own.length && startsWithTechnique(character.id, formId)) {
    learnTechnique(rng.pick(own).id, techniqueStartRank(character.id, formId));
  }
}

export function beginForm(formId: FormId): void {
  resetForm(formId);
  refreshProgress();
  hero.hp = progress.stats.hp;
  hero.energy = Math.min(progress.stats.energy, hero.energy + runRates().startEnergy);
  startClassTechnique(formId);
}
