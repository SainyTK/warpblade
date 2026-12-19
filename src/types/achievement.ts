import type { SourceId } from "./build";
import type { StageId } from "./campaign";
import type { EnemyRank, EnemyType } from "./enemy";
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
  | "evolutions"
  | "ultimates"
  | "coinsBanked"
  | "chests"
  | "flowFulls"
  | "falls"
  | "reels"
  /** times the Cinder Smith went spent after a Furnace Breath that burned no one */
  | "smithSpent";
/** the best a player has ever done; the `run` ones are the most in one run */
export type BestStat = "wave" | "level" | "combo" | "skillLevel" | "chestUpgrades" | "runPerfects" | "runSkillKills";

export type HeroStat = "kills" | "level" | "minis" | "bosses" | "evolutions" | "clears";

/** what the run in play has counted so far, for the goals met within one run */
export interface RunTally {
  perfects: number;
  /** kills by a skill's own hits */
  skillKills: number;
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
  skillsFound: number;
  fusionsFound: number;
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
  | { kind: "skillsFound"; need: number }
  | { kind: "fusionsFound"; need: number }
  | { kind: "goldSpent"; need: number }
  | { kind: "stageClears"; stage: StageId; hyper?: boolean; need: number }
  | { kind: "goalsMet"; of: readonly Goal[]; need: number };

export type AchievementGroup = "Waves" | "Heroes" | "Foes" | "Skill" | "Coins";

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
  | { kind: "comboHit"; moves: number }
  | { kind: "perfect" }
  | { kind: "reel" }
  | { kind: "smithSpent" }
  | { kind: "ultimateLearned" }
  | { kind: "banked"; coins: number }
  | { kind: "skillLevel"; skill: string; level: number }
  | { kind: "evolved"; skill: string; hero: string }
  | { kind: "chestOpened"; upgrades: number }
  | { kind: "flowFull" }
  /** a hero's own stat grows by `add`: a lifetime count */
  | { kind: "heroCount"; stat: string; add: number }
  /** a hero's own stat reached `value`: the best ever is kept */
  | { kind: "heroBest"; stat: string; value: number };
