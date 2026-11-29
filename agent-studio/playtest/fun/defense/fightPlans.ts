import type { Game, StagePlan, StageStep } from "../growth";
import { planStage } from "../growth";
import { SECTION_SECONDS } from "./constants";
import type { FightKind, FightPlan, PlanStep } from "./types";

const setupStep = (step: StageStep): PlanStep => ({
  level: step.to,
  chests: step.chests.length,
  least: Math.max(1, ...step.chests.map((chest) => chest.least)),
});

function fightPlan(game: Game, plan: StagePlan, kind: FightKind): FightPlan {
  const stage = game.stages[plan.id];
  const call = game.defense.calls.find((entry) => entry.kind === kind);
  if (!call) {
    throw new Error(`No ${kind} call in the defense.`);
  }
  const callAt = game.secondsAt(call.at);
  const section = Math.ceil(callAt / SECTION_SECONDS);
  const startAt = (section - 1) * SECTION_SECONDS;
  const before = plan.steps.filter((step) => step.at < startAt);
  const first = plan.steps.find((step) => step.at >= startAt);
  const flow = before.reduce(
    (sum, step) => ({ foes: sum.foes + step.flow.foes, elites: sum.elites + step.flow.elites }),
    { foes: 0, elites: 0 },
  );
  const bigOnes = before.filter((step) => step.kind === "mini" || step.kind === "boss").length;
  const shards = Math.round(
    bigOnes + game.shardDrop.eliteChance * flow.elites + game.shardDrop.minionChance * (flow.foes - flow.elites),
  );
  const foe = kind === "boss" ? stage.boss : stage.mini.base;
  return {
    id: `${plan.id}-${kind}`,
    stage: plan.id,
    stageName: stage.name,
    kind,
    foe,
    foeName: kind === "mini" ? stage.mini.name : game.foeName(foe),
    tier: game.stageTier[plan.id],
    callAt,
    section,
    startAt,
    level: first?.from ?? before.at(-1)?.to ?? 1,
    hearts: shards,
    manas: shards,
    steps: before.map(setupStep),
    designedKillSeconds: game.defense.timeToKill[kind] * game.stageMods(stage).hp,
  };
}

export function fightPlans(game: Game, stages: readonly string[], kinds: readonly FightKind[]): FightPlan[] {
  return stages.flatMap((id) => {
    if (!game.stages[id]) {
      throw new Error(`No stage "${id}".`);
    }
    const plan = planStage(game, id);
    return kinds.map((kind) => fightPlan(game, plan, kind));
  });
}
