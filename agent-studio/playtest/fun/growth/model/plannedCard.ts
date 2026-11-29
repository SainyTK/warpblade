import { CORE_SIZE, EVOLVED_INVESTMENT, PLANNED_PICK } from "../constants";
import type { Build, Card, Game, HeroDef, Ranks, SkillDef } from "../types/game";
import { applyCard, cloneBuild } from "./buildEdits";
import type { PickContext } from "./pickContext";

function thresholdsReached(game: Game, ranks: Ranks): number {
  const { blaze, frost, storm, venom } = game.resonance;
  const effects = [
    ranks.blaze >= blaze.wildfireRank,
    ranks.frost >= frost.shatterRank,
    ranks.storm >= storm.overchargeRank,
    ranks.venom >= venom.plagueRank,
    ranks.void >= game.resonance.void.riftRank,
  ].filter(Boolean).length;
  return effects + game.activeFusions(ranks).length;
}

function coreOf(hero: HeroDef, build: Build): Set<string> {
  const investment = (id: string): number =>
    (build.skills[id] ?? 0) + (build.evolved.includes(id) ? EVOLVED_INVESTMENT : 0);
  const held = hero.skills.filter((skill) => build.skills[skill.id]).map((skill) => skill.id);
  return new Set([...held].sort((a, b) => investment(b) - investment(a)).slice(0, CORE_SIZE));
}

const partnerOfHeld = (hero: HeroDef, build: Build, skill: SkillDef): boolean =>
  hero.skills.some(
    (other) => other.evolution.partner === skill.id && build.skills[other.id] && !build.evolved.includes(other.id),
  );

const partnerHeld = (build: Build, skill: SkillDef): boolean =>
  Boolean(build.skills[skill.evolution.partner]) && !build.evolved.includes(skill.id);

function newSkillScore(context: PickContext, skill: SkillDef, core: Set<string>): number {
  const { hero, build, roles } = context;
  if (partnerHeld(build, skill) || partnerOfHeld(hero, build, skill)) {
    return PLANNED_PICK.newPartner;
  }
  const covered = new Set(hero.skills.filter((other) => build.skills[other.id]).flatMap((other) => other.roles));
  if (skill.roles.some((role) => roles.includes(role) && !covered.has(role))) {
    return PLANNED_PICK.newRole;
  }
  return core.size < CORE_SIZE ? PLANNED_PICK.newCore : PLANNED_PICK.newSpare;
}

function rankScore(context: PickContext, skill: SkillDef, card: Card, core: Set<string>, readyAfter: number): number {
  const { game, hero, build } = context;
  const reach = card.level ?? 0;
  if (readyAfter > game.readyEvolutions(hero, build).length) {
    return PLANNED_PICK.readiesEvolution;
  }
  const partnerNeedsIt =
    partnerOfHeld(hero, build, skill) && (build.skills[skill.id] ?? 0) < game.growth.evolvePartnerLevel;
  if (partnerNeedsIt || partnerHeld(build, skill)) {
    return PLANNED_PICK.evolutionPair + reach;
  }
  return (core.has(skill.id) ? PLANNED_PICK.coreRank : PLANNED_PICK.otherRank) + reach;
}

function cardScore(context: PickContext, card: Card, core: Set<string>): number {
  const { game, hero, build } = context;
  if (card.type === "boon") {
    return PLANNED_PICK.boon;
  }
  const trial = cloneBuild(build);
  applyCard(trial, card);
  const crossed =
    thresholdsReached(game, game.resonanceRanks(trial, hero)) -
    thresholdsReached(game, game.resonanceRanks(build, hero));
  const bonus = Math.max(0, crossed) * PLANNED_PICK.thresholdCrossed;
  const skill = card.type === "skill" ? hero.skills.find((candidate) => candidate.id === card.id) : undefined;
  if (!skill) {
    return PLANNED_PICK.otherCard + bonus;
  }
  if (card.level === 1) {
    const ranks = game.resonanceRanks(build, hero);
    const opensFusion = ranks[skill.element] < game.growth.fusionRank ? PLANNED_PICK.fusionElement : 0;
    return newSkillScore(context, skill, core) + bonus + opensFusion;
  }
  return rankScore(context, skill, card, core, game.readyEvolutions(hero, trial).length) + bonus;
}

export function plannedCard(context: PickContext, cards: readonly Card[]): Card {
  const core = coreOf(context.hero, context.build);
  let best = cards[0];
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const card of cards) {
    const score = cardScore(context, card, core);
    if (score > bestScore) {
      bestScore = score;
      best = card;
    }
  }
  return best;
}
