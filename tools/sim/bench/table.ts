import type { Result } from "./jobs.ts";

const EARLY_LOSS = 150;
const EARLY = 120;

const sum = (results: readonly Result[], key: "asked" | "answered" | "hurt"): number =>
  results.reduce((total, r) => total + r[key], 0);

const mean = (values: number[]): number => values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);

const share = (part: number, whole: number): string => `${Math.round((100 * part) / Math.max(1, whole))}%`;

const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;

function row(results: readonly Result[]): string[] {
  const lost = results.filter((r) => r.outcome === "lost");
  const first = results[0];
  return [
    first.bot,
    first.form,
    first.stage,
    String(results.length),
    share(results.filter((r) => r.outcome === "clear").length, results.length),
    share(lost.length, results.length),
    share(lost.filter((r) => r.stageSeconds < EARLY_LOSS).length, results.length),
    lost.length ? clock(mean(lost.map((r) => r.stageSeconds))) : "-",
    mean(results.map((r) => r.falls)).toFixed(1),
    `${Math.min(...results.map((r) => r.falls))}-${Math.max(...results.map((r) => r.falls))}`,
    mean(results.map((r) => r.level)).toFixed(0),
    mean(results.map((r) => r.kills)).toFixed(0),
    mean(results.map((r) => r.executions)).toFixed(0),
    mean(results.map((r) => r.crystal)).toFixed(2),
    mean(results.map((r) => (60 * r.askedEarly) / Math.min(EARLY, Math.max(1, r.stageSeconds)))).toFixed(0),
    mean(results.map((r) => (60 * (r.asked - r.askedEarly)) / Math.max(1, r.stageSeconds - EARLY))).toFixed(0),
    share(sum(results, "answered"), sum(results, "asked")),
    share(sum(results, "hurt"), sum(results, "asked")),
  ];
}

const HEAD = [
  "bot",
  "form",
  "stage",
  "runs",
  "clear",
  "lost",
  "lost<2:30",
  "lost at",
  "falls",
  "range",
  "level",
  "kills",
  "exec",
  "crystal",
  "asks<2:00",
  "asks>2:00",
  "answered",
  "hurt",
];

/** one line for each bot, form and stage, in the order they were asked for */
export function benchTable(results: readonly Result[]): string {
  const groups = new Map<string, Result[]>();
  for (const r of results) {
    const key = `${r.bot}|${r.form}|${r.stage}`;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }
  const rows = [HEAD, ...[...groups.values()].map(row)];
  const widths = HEAD.map((_, i) => Math.max(...rows.map((cells) => cells[i].length)));
  return rows.map((cells) => cells.map((c, i) => c.padEnd(widths[i])).join("  ")).join("\n");
}
