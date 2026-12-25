import { track } from "../services/analytics";
import type { RunOutcome, RunResult } from "../types/run";
import { bySourceDamage } from "../utils/runReport";
import { currentStage, isAdventure, stageLookShare, stageProgress, stageWon } from "./adventure";
import { bankCoins } from "./coins";
import { coop } from "./coopHooks";
import { feat } from "./feat";
import { countedOutcome } from "./finale";
import { resetRun } from "./run";
import { recordStageResult, runReport, stageResult } from "./runReport";
import { startRun } from "./startRun";
import { character, game, hero } from "./state";
import { isTraining } from "./training";

let last: RunResult = { outcome: "fallen", wave: 0, coins: 0 };
const listeners = new Set<(result: RunResult) => void>();

export const lastRun = (): RunResult => last;

export function onRunEnd(listener: (result: RunResult) => void): void {
  listeners.add(listener);
}

export const stageOutcome = (fate: RunOutcome): RunOutcome => (fate === "fallen" && stageWon() ? "clear" : fate);

export function endRun(fate: RunOutcome): void {
  const room = coop();
  if (room) return room.endRun(fate);
  if (isTraining()) return startRun("Rise again");
  const adventure = isAdventure();
  const outcome = adventure ? stageOutcome(fate) : countedOutcome(fate);
  feat({ kind: "runEnd", outcome, wave: game.wave, hero: character.id });
  const stage = currentStage();
  if (stage && outcome === "clear")
    feat({ kind: "stageCleared", stage: stage.id, hyper: stageProgress().hyper, hero: character.id });
  const report = runReport(outcome);
  const coins = bankCoins();
  const result: RunResult = stage
    ? {
        outcome,
        stage: recordStageResult(stageResult(report, outcome), report),
        coins,
        report,
        scene: { era: stage.era, share: stageLookShare() },
      }
    : { outcome, wave: game.wave, coins, report };
  resetRun("");
  hero.inv = 0;
  reportRun(result);
}

function runEndParams(result: RunResult): Record<string, string | number> {
  const { outcome, coins, report, stage } = result;
  const params = { hero: report?.hero ?? character.id, outcome, coins };
  const run: Record<string, string | number> = stage
    ? { stage: stage.stage, hyper: stage.hyper ? 1 : 0, grade: stage.grade, damage: stage.damage }
    : { wave: result.wave };
  if (!report) return { ...params, ...run };
  const top = bySourceDamage(report.sources)[0]?.id ?? "none";
  return { ...params, ...run, level: report.level, kills: report.kills, top };
}

export function reportRun(result: RunResult): void {
  last = result;
  track("run_end", runEndParams(result));
  for (const listener of listeners) listener(last);
}
