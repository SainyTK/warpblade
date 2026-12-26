import type { SourceId } from "./build";
import type { StageId } from "./campaign";
import type { EnemyRank, EnemyType } from "./enemy";
import type { FormId } from "./heroSheet";
import type { RunOutcome } from "./run";

/** lifetime totals the achievements count up */
export type CountStat =
  | "kills"
  | "clears"
  /** runs that also defeated what comes after the last wave */
  | "beyonds"
  | "miniKills"
  | "bossKills"
  | "perfects"
  | "counters"
  | "executions"
  | "breaks"
  | "classes"
  | "ascensions"
  | "coinsBanked"
  | "chests"
  | "falls"
  | "bigBreaks"
  /** times the Cinder Smith went spent after a Furnace Breath that burned no one */
  | "smithSpent"
  | "expeditions"
  | "pacts"
  | "vowClears"
  | "events"
  | "dailies"
  | "devices";
/** the best a player has ever done; the `run` ones are the most in one run */
export type BestStat =
  | "wave"
  | "level"
  | "rank"
  | "runPerfects"
  | "runExecutions"
  | "legs"
  | "lords"
  | "vows"
  | "streak";

export type HeroStat = "kills" | "level" | "minis" | "bosses" | "clears";

/** what the run in play has counted so far, for the goals met within one run */
export interface RunTally {
  perfects: number;
  executions: number;
  rank: number;
}

/** what the game keeps track of across runs for the achievements and unlocks */
export interface TrackedStats {
  counts: Record<CountStat, number>;
  best: Record<BestStat, number>;
  /** the highest wave cleared with each hero, by hero id */
  heroWave: Record<string, number>;
  /** each hero's own counts and bests, by the stat names its achievements use (`<hero id>.<stat>`) */
  hero: Record<string, number>;
  /** foes slain, by foe type */
  foes: Partial<Record<EnemyType, number>>;
  stages: Record<string, number>;
  /** the run in play; a save never brings it back */
  run: RunTally;
}

/** what a goal is read from: the tracked stats and what the meta save shows */
export interface GoalSource {
  stats: TrackedStats;
  armoryLevels: number;
  heroesBought: number;
  classesMastered: number;
  goldSpent: number;
}

export type Goal =
  | { kind: "count"; stat: CountStat; need: number }
  | { kind: "best"; stat: BestStat; need: number }
  | { kind: "heroWave"; hero: string; need: number }
  | { kind: "foeKills"; foe: EnemyType; need: number }
  /** one of a hero's own stats, counted through the `heroCount` and `heroBest` feats */
  | { kind: "hero"; stat: string; need: number }
  | { kind: "heroStat"; hero: string; stat: HeroStat; need: number }
  | { kind: "armoryLevels"; need: number }
  | { kind: "heroesBought"; need: number }
  | { kind: "classesMastered"; need: number }
  | { kind: "goldSpent"; need: number }
  | { kind: "stageClears"; stage: StageId; hyper?: boolean; need: number }
  | { kind: "goalsMet"; of: readonly Goal[]; need: number };

export type AchievementGroup = "Stages" | "Journeys" | "Heroes" | "Foes" | "Skill" | "Coins";

export interface Achievement {
  id: string;
  name: string;
  /** what to do, shown while it is not earned yet */
  text: string;
  group: AchievementGroup;
  goal: Goal;
  /** coins added to the bank when it is earned */
  reward: number;
  /** shown as ??? until this achievement is earned */
  hiddenUntil?: string;
}

/** how far a goal has come */
export interface GoalProgress {
  have: number;
  need: number;
}

/** something that happened in play that an achievement or an unlock may count */
export type Feat =
  | { kind: "kill"; rank: EnemyRank; foe: EnemyType; hero: string; source?: SourceId }
  | { kind: "levelReached"; level: number; hero: string }
  | { kind: "waveReached"; wave: number }
  | { kind: "waveCleared"; wave: number; hero: string }
  | { kind: "runEnd"; outcome: RunOutcome; wave: number; hero: string }
  | { kind: "stageCleared"; stage: StageId; hyper: boolean; hero: string }
  | { kind: "perfectDodge" }
  | { kind: "counter" }
  | { kind: "execute"; rank: EnemyRank }
  | { kind: "broke"; rank: EnemyRank }
  | { kind: "rankReached"; rank: number }
  | { kind: "classTaken"; hero: string; form: FormId }
  | { kind: "ascended"; hero: string; ascension: string }
  | { kind: "smithSpent" }
  | { kind: "banked"; coins: number }
  | { kind: "chestOpened" }
  | { kind: "legCleared"; legs: number }
  | { kind: "expeditionDone" }
  | { kind: "lordsFelled"; lords: number }
  | { kind: "pactTaken" }
  | { kind: "vowsKept"; vows: number }
  | { kind: "eventWon" }
  | { kind: "dailyDone"; streak: number }
  | { kind: "deviceStruck" }
  /** a hero's own stat grows by `add`: a lifetime count */
  | { kind: "heroCount"; stat: string; add: number }
  /** a hero's own stat reached `value`: the best ever is kept */
  | { kind: "heroBest"; stat: string; value: number };
