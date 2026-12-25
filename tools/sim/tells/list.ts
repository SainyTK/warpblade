import type { TellReport } from "./watch.ts";

/** the shortest a tell may show before its blow lands, by colour */
const LEAST_LEAD = { gold: 0.35, red: 0.5 } as const;

const show = (n: number | null): string => (n === null ? "-" : n.toFixed(2));

export function faultsOf(r: TellReport): string[] {
  const faults: string[] = [];
  if (r.lead.gold !== null && r.lead.gold < LEAST_LEAD.gold) {
    faults.push(`gold lands after ${r.lead.gold}s`);
  }
  if (r.lead.red !== null && r.lead.red < LEAST_LEAD.red) {
    faults.push(`red lands after ${r.lead.red}s`);
  }
  if (r.untold) {
    faults.push(`${r.untold} blows with no tell`);
  }
  if (r.empty) {
    faults.push(`${r.empty} tells with no blow`);
  }
  if (r.miscoloured) {
    faults.push(`${r.miscoloured} blows in the wrong colour`);
  }
  return faults;
}

/** print one line a foe, every foe or only those with faults; returns how many have faults */
export function listTells(reports: readonly (TellReport & { label: string })[], all: boolean): number {
  let faulty = 0;
  const width = Math.max(...reports.map((r) => r.label.length));
  console.log(`${"foe".padEnd(width)}  gold  red  blows  gold lead  red lead  faults`);
  for (const r of reports) {
    const faults = faultsOf(r);
    if (faults.length) {
      faulty++;
    }
    if (!all && !faults.length) {
      continue;
    }
    const cells = [
      r.label.padEnd(width),
      String(r.tells.gold).padStart(4),
      String(r.tells.red).padStart(4),
      String(r.blows).padStart(6),
      show(r.lead.gold).padStart(9),
      show(r.lead.red).padStart(9),
      faults.join("; ") || "clean",
    ];
    if (faults.length) {
      cells.push(`[${r.where.join(", ")}]`);
    }
    console.log(cells.join("  "));
  }
  console.log(`${faulty} of ${reports.length} foes have faults`);
  return faulty;
}
