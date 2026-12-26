import { ENEMIES } from "../constants/enemies";
import type { BestStat, CountStat, Feat, HeroStat, RunTally, TrackedStats } from "../types/achievement";
import type { StageId } from "../types/campaign";
import type { EnemyType } from "../types/enemy";
import { count, isRecord } from "./saveFields";

const COUNT_STATS: readonly CountStat[] = [
  "kills",
  "clears",
  "beyonds",
  "miniKills",
  "bossKills",
  "perfects",
  "counters",
  "executions",
  "breaks",
  "classes",
  "ascensions",
  "coinsBanked",
  "chests",
  "falls",
  "bigBreaks",
  "smithSpent",
  "expeditions",
  "pacts",
  "vowClears",
  "events",
  "dailies",
  "devices",
];
const BEST_STATS: readonly BestStat[] = [
  "wave",
  "level",
  "rank",
  "runPerfects",
  "runExecutions",
  "legs",
  "lords",
  "vows",
  "streak",
];

function counts<K extends string>(keys: readonly K[], raw: unknown): Record<K, number> {
  const saved = isRecord(raw) ? raw : {};
  return Object.fromEntries(keys.map((k) => [k, count(saved[k])])) as Record<K, number>;
}

export const emptyTracked = (): TrackedStats => parseTracked(null);
export const emptyRun = (): RunTally => ({ perfects: 0, executions: 0, rank: 0 });

/** the whole, positive numbers of a saved record, by key */
function wholeNumbers(raw: unknown): Record<string, number> {
  const kept: Record<string, number> = {};
  if (isRecord(raw)) for (const [key, value] of Object.entries(raw)) if (count(value)) kept[key] = count(value);
  return kept;
}

const isFoe = (key: string): key is EnemyType => Object.hasOwn(ENEMIES, key);

/** the kills of each foe type the game still has; a save from before foes were counted reads as none */
function foeKills(raw: unknown): Partial<Record<EnemyType, number>> {
  const kept: Partial<Record<EnemyType, number>> = {};
  for (const [key, value] of Object.entries(wholeNumbers(raw))) if (isFoe(key)) kept[key] = value;
  return kept;
}

/** read saved tracked stats, keeping known counters as whole, positive numbers; anything else starts at 0 */
export function parseTracked(raw: unknown): TrackedStats {
  const saved = isRecord(raw) ? raw : {};
  return {
    counts: counts(COUNT_STATS, saved.counts),
    best: counts(BEST_STATS, saved.best),
    heroWave: wholeNumbers(saved.heroWave),
    hero: wholeNumbers(saved.hero),
    foes: foeKills(saved.foes),
    stages: wholeNumbers(saved.stages),
    run: emptyRun(),
  };
}

const raise = (now: number, to: number): number => Math.max(now, to);

export const heroStatKey = (hero: string, stat: HeroStat): string => `${hero}.${stat}`;

export const stageKey = (stage: StageId, hyper = false): string => (hyper ? `${stage}.hyper` : stage);

/** the stats after something happened in play */
export function applyFeat(s: TrackedStats, feat: Feat): TrackedStats {
  const c = { ...s.counts };
  const best = { ...s.best };
  const heroWave = { ...s.heroWave };
  const hero = { ...s.hero };
  const foes = { ...s.foes };
  const stages = { ...s.stages };
  const run = { ...s.run };
  const add = (key: string, by = 1): void => {
    hero[key] = (hero[key] ?? 0) + by;
  };
  switch (feat.kind) {
    case "kill":
      c.kills++;
      foes[feat.foe] = (foes[feat.foe] ?? 0) + 1;
      add(heroStatKey(feat.hero, "kills"));
      if (feat.rank === "mini") {
        c.miniKills++;
        add(heroStatKey(feat.hero, "minis"));
      }
      if (feat.rank === "boss") {
        c.bossKills++;
        add(heroStatKey(feat.hero, "bosses"));
      }
      break;
    case "levelReached":
      best.level = raise(best.level, feat.level);
      hero[heroStatKey(feat.hero, "level")] = raise(hero[heroStatKey(feat.hero, "level")] ?? 0, feat.level);
      break;
    case "waveReached":
      best.wave = raise(best.wave, feat.wave);
      break;
    case "waveCleared":
      heroWave[feat.hero] = raise(heroWave[feat.hero] ?? 0, feat.wave);
      break;
    case "runEnd":
      if (feat.outcome === "clear" || feat.outcome === "beyond") {
        c.clears++;
        if (feat.outcome === "beyond") c.beyonds++;
        heroWave[feat.hero] = raise(heroWave[feat.hero] ?? 0, feat.wave);
      }
      if (feat.outcome === "fallen") c.falls++;
      break;
    case "stageCleared": {
      const key = stageKey(feat.stage, feat.hyper);
      stages[key] = (stages[key] ?? 0) + 1;
      add(`${feat.hero}.stage.${key}`);
      add(heroStatKey(feat.hero, "clears"));
      break;
    }
    case "perfectDodge":
      c.perfects++;
      run.perfects++;
      best.runPerfects = raise(best.runPerfects, run.perfects);
      break;
    case "counter":
      c.counters++;
      break;
    case "execute":
      c.executions++;
      run.executions++;
      best.runExecutions = raise(best.runExecutions, run.executions);
      break;
    case "broke":
      c.breaks++;
      if (feat.rank === "mini" || feat.rank === "boss") {
        c.bigBreaks++;
      }
      break;
    case "rankReached":
      run.rank = raise(run.rank, feat.rank);
      best.rank = raise(best.rank, feat.rank);
      break;
    case "classTaken":
      c.classes++;
      break;
    case "ascended":
      c.ascensions++;
      break;
    case "smithSpent":
      c.smithSpent++;
      break;
    case "banked":
      c.coinsBanked += Math.max(0, feat.coins);
      break;
    case "chestOpened":
      c.chests++;
      break;
    case "legCleared":
      best.legs = raise(best.legs, feat.legs);
      break;
    case "expeditionDone":
      c.expeditions++;
      break;
    case "lordsFelled":
      best.lords = raise(best.lords, feat.lords);
      break;
    case "pactTaken":
      c.pacts++;
      break;
    case "vowsKept":
      c.vowClears++;
      best.vows = raise(best.vows, feat.vows);
      break;
    case "eventWon":
      c.events++;
      break;
    case "dailyDone":
      c.dailies++;
      best.streak = raise(best.streak, feat.streak);
      break;
    case "deviceStruck":
      c.devices++;
      break;
    case "heroCount":
      add(feat.stat, Math.max(0, feat.add));
      break;
    case "heroBest":
      hero[feat.stat] = raise(hero[feat.stat] ?? 0, feat.value);
      break;
  }
  return { counts: c, best, heroWave, hero, foes, stages, run };
}
