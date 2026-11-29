import type { BigFoeKind, SkillRole } from "./game";

export type CardPolicy = "random" | "planned" | "strongest";

export interface Crowd {
  foesInReach: number;
  hitsPerFoe: number;
  minionShare: number;
}

export interface Chest {
  level: number;
  wave: number;
  least: number;
}

export type StepKind = "field" | "swarm" | BigFoeKind;

export interface CalledFoe {
  kind: BigFoeKind;
  due: number;
  at: number;
  end: number;
  xp: number;
}

export interface SwarmBurst {
  at: number;
  foes: number;
  elites: number;
  xp: number;
}

export interface DefenseTimeline {
  end: number;
  called: readonly CalledFoe[];
  swarm: SwarmBurst;
}

export interface FoeFlow {
  foes: number;
  elites: number;
}

export interface StageStep {
  kind: StepKind;
  at: number;
  from: number;
  to: number;
  seconds: number;
  chests: readonly Chest[];
  foes: readonly string[];
  flow: FoeFlow;
  bigFoe: string | null;
}

export interface StagePlan {
  id: string;
  parSeconds: number;
  called: readonly CalledFoe[];
  swarm: SwarmBurst;
  hazard: boolean;
  steps: readonly StageStep[];
  sides: readonly { id: string; seconds: number }[];
  openingActEnd: number;
  bossStep: number;
  openingLevel: number;
  bossLevel: number;
  foeHpGrowth: number;
  roles: readonly SkillRole[];
}

export interface FirstSeen {
  id: string;
  seconds: number;
}

export interface RunRecord {
  hero: string;
  policy: CardPolicy;
  seed: number;
  stage: string;
  finalLevel: number;
  heroDpsGrowth: number;
  heroDpsGrowthLowCrowd: number;
  heroDpsGrowthHighCrowd: number;
  foeHpGrowth: number;
  parSeconds: number;
  fullAtSeconds: number | null;
  picks: number;
  picksBeforeFull: number;
  boonPicks: number;
  boonsTaken: number;
  chests: number;
  chestUpgrades: number;
  chestEvolutions: number;
  core: string;
  skillsFirstOffered: readonly FirstSeen[];
  evolutions: readonly FirstSeen[];
  bossPower: number;
  powerAt: Readonly<Record<string, number>>;
}

export interface StageNovelty {
  stage: string;
  minutes: number;
  world: Record<string, number>;
  skills: number;
  evolutions: number;
  runs: number;
  perTenMinutes: number;
}

export interface GrowthSample {
  root: string;
  outDir: string;
  measures: readonly string[];
  heroes: readonly string[];
  runs: number;
}

export interface GrowthData {
  plans: readonly StagePlan[];
  randomRuns: readonly RunRecord[];
  plannedRuns: readonly RunRecord[];
  strongestRuns: readonly RunRecord[];
  novelty: readonly StageNovelty[];
  comparison: PolicyComparison | null;
}

export interface Spread {
  low: number | null;
  median: number | null;
  high: number | null;
}

export interface PolicyStats {
  runs: number;
  power: Record<string, Spread>;
  evolutions: { median: number | null; mean: number; anyShare: number };
  boonPicks: number | null;
  boonsTaken: number | null;
}

export interface HeroComparison {
  hero: string;
  policies: Partial<Record<CardPolicy, PolicyStats>>;
  overRandom: Partial<Record<CardPolicy, Record<string, number | null>>>;
}

export interface PolicyComparison {
  levels: readonly number[];
  heroes: HeroComparison[];
  overall: HeroComparison;
}
