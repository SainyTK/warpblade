import {
  ALWAYS_NEEDED_ROLES,
  BOSS_CHEST_LEAST,
  ELITE_CHEST_LEAST,
  FIELD_STEP_SECONDS,
  HIGHEST_WAVE,
} from "../constants";
import type { Game, SkillRole, StageDef, StageMods } from "../types/game";
import type { CalledFoe, Chest, DefenseTimeline, StagePlan, StageStep } from "../types/model";
import { defenseTimeline, foeFlow } from "./defenseTimeline";
import { fieldFoeHp } from "./fieldFoeHp";

interface PlanContext {
  game: Game;
  stage: StageDef;
  mods: StageMods;
  timeline: DefenseTimeline;
  bonusXp: number;
  elites: number;
  elitesOpened: number;
}

const waveFor = (game: Game, level: number): number =>
  Math.min(HIGHEST_WAVE, Math.max(1, Math.round(game.bandWave(level))));

function levelAtXp(game: Game, xp: number): number {
  let level = 1;
  while (level < game.maxLevel && game.xpToReach(level + 1) <= xp + 1e-6) {
    level++;
  }
  return level;
}

const levelAt = (context: PlanContext, seconds: number): number =>
  levelAtXp(context.game, context.game.xpToReach(context.game.levelAtSecond(seconds)) + context.bonusXp);

function fieldFoes(context: PlanContext, level: number): string[] {
  const { game, stage } = context;
  const walkers = game.ladderChoices(stage.ladder, level, (foe) => !game.flies(foe));
  const flyers = game.ladderChoices(stage.ladder, level, (foe) => game.flies(foe));
  return [...new Set([...walkers, ...flyers].map((choice) => choice.foe))];
}

function chestsFor(context: PlanContext, elites: number, level: number): Chest[] {
  context.elites += elites;
  const opened = Math.floor(context.elites / context.game.defense.eliteChestEvery) - context.elitesOpened;
  context.elitesOpened += opened;
  const wave = waveFor(context.game, level);
  return Array.from({ length: opened }, () => ({ level, wave, least: ELITE_CHEST_LEAST }));
}

function fieldStep(context: PlanContext, at: number, until: number): StageStep {
  const from = levelAt(context, at);
  const to = levelAt(context, until);
  const flow = foeFlow(context.game, context.mods, context.timeline, at, until);
  const chests = chestsFor(context, flow.elites, to);
  return { kind: "field", at, from, to, seconds: until - at, chests, foes: fieldFoes(context, to), flow, bigFoe: null };
}

function swarmStep(context: PlanContext): StageStep {
  const { swarm } = context.timeline;
  const from = levelAt(context, swarm.at);
  context.bonusXp += swarm.xp;
  const to = levelAt(context, swarm.at);
  const chests = chestsFor(context, swarm.elites, to);
  const flow = { foes: swarm.foes, elites: swarm.elites };
  return {
    kind: "swarm",
    at: swarm.at,
    from,
    to,
    seconds: 0,
    chests,
    foes: fieldFoes(context, from),
    flow,
    bigFoe: null,
  };
}

function bigFoeStep(context: PlanContext, call: CalledFoe): StageStep {
  const { game, stage } = context;
  const from = levelAt(context, call.at);
  context.bonusXp += call.xp;
  const to = levelAt(context, call.at);
  const least = call.kind === "boss" ? BOSS_CHEST_LEAST : ELITE_CHEST_LEAST;
  const foe = call.kind === "boss" ? stage.boss : call.kind === "mini" ? stage.mini.base : null;
  const foes =
    call.kind === "boss"
      ? [stage.boss, ...game.bossAdds(stage.boss)]
      : call.kind === "mini"
        ? [stage.mini.base, ...stage.mini.adds]
        : fieldFoes(context, from);
  const elite = call.kind === "elite" ? 1 : 0;
  return {
    kind: call.kind,
    at: call.at,
    from,
    to,
    seconds: 0,
    chests: [{ level: to, wave: waveFor(game, to), least }],
    foes,
    flow: { foes: elite, elites: elite },
    bigFoe: foe,
  };
}

function eventSteps(context: PlanContext, at: number, until: number): StageStep[] {
  const { called, swarm } = context.timeline;
  const inStep = (second: number): boolean => second >= at && second < until;
  const events = [
    ...called.filter((call) => inStep(call.at)).map((call) => ({ at: call.at, step: () => bigFoeStep(context, call) })),
    ...(inStep(swarm.at) ? [{ at: swarm.at, step: () => swarmStep(context) }] : []),
  ];
  return events.sort((a, b) => a.at - b.at).map((event) => event.step());
}

function sideOpenings(game: Game): { id: string; seconds: number }[] {
  const seen = new Map<string, number>();
  for (let second = 0; second < game.defense.seconds; second++) {
    for (const side of game.frontAt(second).sides) {
      if (!seen.has(side)) {
        seen.set(side, second);
      }
    }
  }
  return [...seen].map(([id, seconds]) => ({ id, seconds }));
}

function neededRoles(game: Game, stage: StageDef): SkillRole[] {
  const flyers = stage.ladder.some((rung) => game.flies(rung.foe));
  return flyers ? [...ALWAYS_NEEDED_ROLES, "air"] : [...ALWAYS_NEEDED_ROLES];
}

export function planStage(game: Game, stageId: string): StagePlan {
  const stage = game.stages[stageId];
  const mods = game.stageMods(stage);
  const timeline = defenseTimeline(game, mods);
  const context: PlanContext = { game, stage, mods, timeline, bonusXp: 0, elites: 0, elitesOpened: 0 };
  const total = timeline.end;
  const steps: StageStep[] = [];
  for (let at = 0; at < total; at += FIELD_STEP_SECONDS) {
    const until = Math.min(total, at + FIELD_STEP_SECONDS);
    steps.push(fieldStep(context, at, until));
    steps.push(...eventSteps(context, at, until));
  }
  const openingActEnd = steps.findIndex((step) => step.kind === "elite");
  const bossStep = steps.findIndex((step) => step.kind === "boss");
  if (openingActEnd < 0 || bossStep < 0) {
    throw new Error(`${stageId} has no elite call or no boss call in its defense`);
  }
  const openingLevel = steps[openingActEnd].to;
  const bossLevel = steps[bossStep].from;
  return {
    id: stageId,
    parSeconds: total,
    called: timeline.called,
    swarm: timeline.swarm,
    hazard: Boolean(stage.hazard),
    steps,
    sides: sideOpenings(game),
    openingActEnd,
    bossStep,
    openingLevel,
    bossLevel,
    foeHpGrowth: fieldFoeHp(game, stage, mods, bossLevel) / fieldFoeHp(game, stage, mods, openingLevel),
    roles: neededRoles(game, stage),
  };
}
