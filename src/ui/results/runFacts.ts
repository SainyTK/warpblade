import { RANKS } from "../../constants/duel";
import type { StageBest, StageRecordKey } from "../../types/records";
import type { RunReport, StageResult } from "../../types/run";
import { minutesSeconds, shortNumber } from "../../utils/runReport";
import { el } from "../dom";

interface Fact {
  label: string;
  value: string;
  best?: string;
  record?: boolean;
}

function stageFacts(report: RunReport, stage: StageResult, best: StageBest | null): Fact[] {
  const beaten = (key: StageRecordKey): boolean => stage.beaten.includes(key);
  const fastest = best?.fastestClear;
  return [
    {
      label: stage.cleared ? "Cleared in" : "Held for",
      value: minutesSeconds(report.seconds),
      best: fastest ? `Best ${minutesSeconds(fastest)}` : undefined,
      record: beaten("fastestClear"),
    },
    {
      label: "Level",
      value: String(report.level),
      best: best ? `Best ${best.highestLevel}` : undefined,
      record: beaten("highestLevel"),
    },
    { label: "Foes defeated", value: String(report.kills) },
    { label: "Best rank", value: RANKS[report.bestRank] },
    {
      label: "Damage",
      value: shortNumber(stage.damage),
      best: best ? `Best ${shortNumber(best.mostDamage)}` : undefined,
      record: beaten("mostDamage"),
    },
  ];
}

export function runFacts(report: RunReport, stage: StageResult, best: StageBest | null): HTMLElement {
  const box = el("dl", "run-facts");
  const facts = stageFacts(report, stage, best);
  box.append(
    ...facts.map(({ label, value, best: held, record }) => {
      const fact = el("div", "");
      fact.append(el("dt", "", label), el("dd", "", value));
      if (record) fact.append(el("dd", "run-record", "New best"));
      else if (held) fact.append(el("dd", "run-best", held));
      return fact;
    }),
  );
  return box;
}
