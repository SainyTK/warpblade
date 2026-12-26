import { giveBurst, resetForm } from "../../combat";
import { STAGES } from "../../stages";
import type { StageId } from "../../types/campaign";
import type { CarriedHero, LegPlan } from "../../types/journey";
import { beginAdventure, crystalView, startLeg } from "../adventure";
import { clearField } from "../clearField";
import { refreshProgress } from "../progress";
import { game, hero, progress } from "../state";

export function carryHero(): CarriedHero {
  const { level, xp, build, heartShards, manaShards } = progress;
  const { hp, energy, burst, form } = hero;
  return { form, level, xp, build: { ...build, chest: null }, heartShards, manaShards, hp, energy, burst };
}

export function wearCarried(carried: CarriedHero): void {
  const { level, xp, build, heartShards, manaShards, hp, energy, burst, form } = carried;
  Object.assign(progress, { level, xp, build, heartShards, manaShards, picks: [] });
  resetForm(form);
  refreshProgress();
  Object.assign(hero, { hp: Math.min(hp, progress.stats.hp), energy, burst: 0 });
  giveBurst(burst);
}

export const crystalLeft = (): number => crystalView()?.share ?? 1;

export function enterLeg(stage: StageId, plan: LegPlan, title: string): void {
  clearField();
  resetForm(hero.form);
  beginAdventure(stage, false, plan);
  startLeg(title || STAGES[stage].name);
  game.mode = "play";
}
