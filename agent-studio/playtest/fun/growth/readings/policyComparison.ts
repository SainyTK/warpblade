import { BOSS_CALL, COMPARED_POLICIES, KEY_LEVELS, SPREAD_QUANTILES } from "../constants";
import type { CardPolicy, HeroComparison, PolicyComparison, PolicyStats, RunRecord, Spread } from "../types/model";
import { median } from "../utils/median";
import { quantile } from "../utils/quantile";

const powerOf = (run: RunRecord, point: string): number | undefined =>
  point === BOSS_CALL ? run.bossPower : run.powerAt[point];

const points = (): string[] => [...KEY_LEVELS.map(String), BOSS_CALL];

function spread(values: readonly number[]): Spread {
  return {
    low: quantile(values, SPREAD_QUANTILES.low),
    median: median(values),
    high: quantile(values, SPREAD_QUANTILES.high),
  };
}

function statsOf(runs: readonly RunRecord[]): PolicyStats {
  const power = Object.fromEntries(
    points().map((point) => [
      point,
      spread(runs.map((run) => powerOf(run, point)).filter((value) => value !== undefined)),
    ]),
  );
  const evolved = runs.map((run) => run.evolutions.length);
  return {
    runs: runs.length,
    power,
    evolutions: {
      median: median(evolved),
      mean: evolved.reduce((sum, count) => sum + count, 0) / Math.max(1, evolved.length),
      anyShare: evolved.filter((count) => count > 0).length / Math.max(1, evolved.length),
    },
    boonPicks: median(runs.map((run) => run.boonPicks)),
    boonsTaken: median(runs.map((run) => run.boonsTaken)),
  };
}

const runKey = (run: RunRecord): string => `${run.hero}:${run.seed}`;

function pairedRatios(runs: readonly RunRecord[], baseline: readonly RunRecord[]): Record<string, number | null> {
  const bySeed = new Map(baseline.map((run) => [runKey(run), run]));
  return Object.fromEntries(
    points().map((point) => {
      const ratios: number[] = [];
      for (const run of runs) {
        const base = bySeed.get(runKey(run));
        const top = powerOf(run, point);
        const bottom = base ? powerOf(base, point) : undefined;
        if (top !== undefined && bottom !== undefined && bottom > 0) {
          ratios.push(top / bottom);
        }
      }
      return [point, median(ratios)];
    }),
  );
}

function compare(hero: string, runsByPolicy: Partial<Record<CardPolicy, readonly RunRecord[]>>): HeroComparison {
  const policies: HeroComparison["policies"] = {};
  const overRandom: HeroComparison["overRandom"] = {};
  const random = runsByPolicy.random ?? [];
  for (const policy of COMPARED_POLICIES) {
    const runs = runsByPolicy[policy] ?? [];
    if (runs.length === 0) {
      continue;
    }
    policies[policy] = statsOf(runs);
    if (policy !== "random" && random.length > 0) {
      overRandom[policy] = pairedRatios(runs, random);
    }
  }
  return { hero, policies, overRandom };
}

export function policyComparison(runsByPolicy: Partial<Record<CardPolicy, readonly RunRecord[]>>): PolicyComparison {
  const all = COMPARED_POLICIES.flatMap((policy) => runsByPolicy[policy] ?? []);
  const heroes = [...new Set(all.map((run) => run.hero))];
  const ofHero = (hero: string): Partial<Record<CardPolicy, readonly RunRecord[]>> =>
    Object.fromEntries(
      COMPARED_POLICIES.map((policy) => [policy, (runsByPolicy[policy] ?? []).filter((run) => run.hero === hero)]),
    );
  return {
    levels: KEY_LEVELS,
    heroes: heroes.map((hero) => compare(hero, ofHero(hero))),
    overall: compare("all", runsByPolicy),
  };
}
