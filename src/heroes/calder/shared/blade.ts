import { tech } from "../../../combat";
import type { HitSpec, Landed, MoveRun } from "../../../types/moves";
import { loadRounds, roundCap, roundsLeft } from "./rounds";
import { hammer } from "./sounds";

const PER_CHAMBER = 0.1;
const IRON = { power: 2, rounds: 2 } as const;
const BLUNT: ReadonlySet<string> = new Set(["pommel", "bash", "whip"]);
const DROPS: ReadonlySet<string> = new Set(["dive", "crash"]);

const isEmptyBlow = (run: MoveRun): boolean => BLUNT.has(run.id) || (DROPS.has(run.id) && run.n === 0);

export function bladeBlow(hit: HitSpec, run: MoveRun): HitSpec {
  if (run.def.button === "light" && tech("ca_chamber") > 0) {
    return { ...hit, power: hit.power * (1 + PER_CHAMBER * (roundCap() - roundsLeft())) };
  }
  return isEmptyBlow(run) && tech("ca_iron") > 0 ? { ...hit, power: hit.power * IRON.power } : hit;
}

const paid = new WeakSet<MoveRun>();

export function bladeLanded(hit: Landed, run: MoveRun | null, lastCut: string): void {
  if (!run || hit.move !== run.id || paid.has(run)) {
    return;
  }
  const rounds =
    isEmptyBlow(run) && tech("ca_iron") > 1 ? IRON.rounds : run.id === lastCut && tech("ca_chamber") > 1 ? 1 : 0;
  if (rounds > 0) {
    paid.add(run);
    loadRounds(rounds);
    hammer();
  }
}
