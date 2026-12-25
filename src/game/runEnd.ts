import { track } from "../services/analytics";
import type { RunOutcome, RunResult } from "../types/run";
import { bySourceDamage } from "../utils/runReport";
import { currentStage, stageLookShare, stageProgress, stageWon } from "./adventure";
import { bankCoins } from "./coins";
import { coop } from "./coopHooks";
import { feat } from "./feat";
import { resetRun } from "./run";
import { recordStageResult, runReport, stageResult } from "./runReport";
import { startRun } from "./startRun";
import { character, game, hero } from "./state";
import { isTraining } from "./training";

let last: RunResult | null = null;
const listeners = new Set<(result: RunResult) => void>();

export const lastRun = (): RunResult | null => last;

export function onRunEnd(listener: (result: RunResult) => void): void {
  listeners.add(listener);
}

export const stageOutcome = (fate: RunOutcome): RunOutcome => (fate === "fallen" && stageWon() ? "clear" : fate);

export function endRun(fate: RunOutcome): void {
  const room = coop();
  if (room) return room.endRun(fate);
  const stage = currentStage();
  if (isTraining() || !stage) return startRun("Rise again");
  const outcome = stageOutcome(fate);
  feat({ kind: "runEnd", outcome, wave: game.wave, hero: character.id });
  if (outcome === "clear")
    feat({ kind: "stageCleared", stage: stage.id, hyper: stageProgress().hyper, hero: character.id });
  const report = runReport(outcome);
  const coins = bankCoins();
  const result: RunResult = {
    outcome,
    stage: recordStageResult(stageResult(report, outcome), report),
    coins,
    report,
    scene: { era: stage.era, share: stageLookShare() },
  };
  resetRun("");
  hero.inv = 0;
  reportRun(result);
}

function runEndParams(result: RunResult): Record<string, string | number> {
  const { outcome, coins, report, stage } = result;
  const top = bySourceDamage(report.sources)[0]?.id ?? "none";
  return {
    hero: report.hero,
    outcome,
    coins,
    stage: stage.stage,
    hyper: stage.hyper ? 1 : 0,
    grade: stage.grade,
    damage: stage.damage,
    level: report.level,
    kills: report.kills,
    form: report.form,
    rank: report.bestRank,
    top,
  };
}

export function reportRun(result: RunResult): void {
  last = result;
  track("run_end", runEndParams(result));
  for (const listener of listeners) listener(last);
}
