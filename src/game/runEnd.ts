import { track } from "../services/analytics";
import { STAGES } from "../stages";
import { clearBonds, swornVows } from "../store/bonds";
import { finishDaily } from "../store/daily";
import type { StageDef } from "../types/campaign";
import type { RunOutcome, RunResult } from "../types/run";
import { bySourceDamage } from "../utils/runReport";
import { currentStage, stageLookShare, stageProgress, stageWon } from "./adventure";
import { bankCoins } from "./coins";
import { coop } from "./coopHooks";
import { feat } from "./feat";
import { inJourney, journeyResult, legEnded, secretLordFelled } from "./journey";
import { setJourney } from "./journey/state";
import { restoreHeroChoice, startPractice } from "./practice";
import { resetRun } from "./run";
import { recordStageResult, runReport, stageResult } from "./runReport";
import { stageChoice, startRun } from "./startRun";
import { character, game, hero } from "./state";
import { isTraining } from "./training";

let last: RunResult | null = null;
const listeners = new Set<(result: RunResult) => void>();

export const lastRun = (): RunResult | null => last;

export function onRunEnd(listener: (result: RunResult) => void): void {
  listeners.add(listener);
}

const restListeners = new Set<() => void>();

export function onJourneyRest(listener: () => void): void {
  restListeners.add(listener);
}

function noteVows(outcome: RunOutcome): void {
  const vows = swornVows().length;
  if (outcome === "clear" && vows > 0) feat({ kind: "vowsKept", vows });
}

export const stageOutcome = (fate: RunOutcome): RunOutcome => (fate === "fallen" && stageWon() ? "clear" : fate);

function settleDaily(): RunResult["daily"] {
  const key = stageChoice().daily;
  if (!key || inJourney()) return undefined;
  const done = finishDaily(key);
  if (done) feat({ kind: "dailyDone", streak: done.streak });
  return done ?? undefined;
}

function closeRun(outcome: RunOutcome, stage: StageDef): RunResult {
  const report = runReport(outcome);
  const journey = journeyResult();
  const result = stageResult(report, outcome);
  return {
    outcome,
    stage: journey ? result : recordStageResult(result, report),
    coins: bankCoins(),
    report,
    scene: { era: stage.era, share: stageLookShare() },
    journey,
    vows: swornVows(),
    daily: outcome === "clear" ? settleDaily() : undefined,
  };
}

function settleBonds(): void {
  setJourney(null);
  clearBonds();
}

export function endJourney(): void {
  const stage = currentStage() ?? STAGES.prologue;
  const result = closeRun("clear", stage);
  settleBonds();
  resetRun("");
  hero.inv = 0;
  reportRun(result);
}

export function endRun(fate: RunOutcome): void {
  const room = coop();
  if (room) return room.endRun(fate);
  if (inJourney()) {
    const after = legEnded(stageOutcome(fate));
    if (after === "fighting") return;
    if (after === "resting") {
      for (const listener of restListeners) listener();
      return;
    }
  }
  const stage = currentStage();
  if (isTraining()) return startPractice();
  if (!stage) return startRun("Rise again");
  const outcome = secretLordFelled() ? "beyond" : stageOutcome(fate);
  feat({ kind: "runEnd", outcome, wave: game.wave, hero: character.id });
  if (outcome === "clear" && !inJourney())
    feat({ kind: "stageCleared", stage: stage.id, hyper: stageProgress().hyper, hero: character.id });
  noteVows(outcome);
  const result = closeRun(outcome, stage);
  settleBonds();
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
  restoreHeroChoice();
  last = result;
  track("run_end", runEndParams(result));
  for (const listener of listeners) listener(last);
}
