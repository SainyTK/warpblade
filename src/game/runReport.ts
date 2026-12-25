import { goalSource } from "../store/achievements";
import { earnMastery } from "../store/mastery";
import { recordStageRun } from "../store/stageRecords";
import type { MasteryGain } from "../types/mastery";
import type { RunOutcome, RunReport, StageResult } from "../types/run";
import { stageGrade } from "../utils/stageGrade";
import { stageKey } from "../utils/trackedStats";
import { isAdventure, stageProgress, stageSeconds, stageWhere } from "./adventure";
import { heldSources } from "./damageLedger";
import { character, game, hero, progress } from "./state";

const isCleared = (outcome: RunOutcome): boolean => outcome === "clear" || outcome === "beyond";

function earnRunMastery(
  heroId: string,
  form: string,
  outcome: RunOutcome,
  seconds: number,
  hyper: boolean,
): MasteryGain {
  const cleared = isCleared(outcome);
  return earnMastery(heroId, form, {
    share: cleared ? 1 : seconds / stageProgress().parSeconds,
    cleared,
    executions: goalSource().stats.run.executions,
    hyper,
  });
}

export function withGuestMastery(report: RunReport, stage: StageResult, outcome: RunOutcome): RunReport {
  if (outcome === "left") {
    return report;
  }
  return { ...report, mastery: earnRunMastery(report.hero, report.form, outcome, report.seconds, stage.hyper) };
}

export function runReport(outcome: RunOutcome, earns = true): RunReport {
  const seconds = isAdventure() ? stageSeconds() : game.clock;
  return {
    hero: character.id,
    seconds,
    cleared: game.cleared,
    level: progress.level,
    kills: game.kills,
    form: hero.form,
    bestRank: goalSource().stats.run.rank,
    sources: heldSources(),
    mastery:
      earns && isAdventure() && outcome !== "left"
        ? earnRunMastery(character.id, hero.form, outcome, seconds, stageProgress().hyper)
        : null,
  };
}

export function stageResult(report: RunReport, outcome: RunOutcome): StageResult {
  const stage = stageProgress();
  const cleared = isCleared(outcome);
  const damage = Math.round(report.sources.reduce((total, source) => total + source.damage, 0));
  return {
    stage: stage.stage,
    hyper: stage.hyper,
    cleared,
    grade: stageGrade({ ...stage, cleared, seconds: report.seconds }),
    damage,
    where: stageWhere(),
    miniDefeated: stage.miniDefeated,
    beaten: [],
  };
}

export function recordStageResult(result: StageResult, report: RunReport): StageResult {
  const beaten = recordStageRun({
    key: stageKey(result.stage, result.hyper),
    cleared: result.cleared,
    seconds: report.seconds,
    grade: result.grade,
    damage: result.damage,
    level: report.level,
  });
  return { ...result, beaten };
}
