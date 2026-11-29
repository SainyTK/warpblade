export type SkillKind = "attack" | "spell" | "summon" | "movement" | "dot" | "passive" | "ultimate";

export type SkillRisk = "easy" | "timed" | "precise";

export type ElementId = "blaze" | "frost" | "storm" | "venom" | "void";

export type Ranks = Record<ElementId, number>;

export type SkillRole = "crowd" | "boss" | "air" | "survival";

export interface SkillDef {
  id: string;
  kind: SkillKind;
  risk: SkillRisk;
  element: ElementId;
  roles: readonly SkillRole[];
  evolution: { partner: string };
}

export interface HeroDef {
  id: string;
  base: { ad: number; ap: number; crit: number };
  skills: readonly SkillDef[];
}

export interface Build {
  skills: Record<string, number>;
  arts: Record<string, number>;
  evolved: string[];
  mastery: Record<string, number>;
  chargeRank: number;
  attunement: Record<string, number>;
  banished: string[];
}

export interface Card {
  type: string;
  id: string;
  level?: number;
}

export interface ChestReward {
  type: string;
  id?: string;
  level?: number;
}

export interface Random {
  next(): number;
  pick<T>(items: readonly T[]): T;
}

export interface HeroStats {
  ad: number;
  ap: number;
  aspd: number;
  haste: number;
  crit: number;
}

export interface StatRow {
  scale?: { ad?: number; ap?: number };
}

export interface LadderFoe {
  foe: string;
  level: number;
  hits: number;
}

export interface StageMods {
  hp: number;
  crowd: number;
  eliteEvery: number;
}

export interface MiniBoss {
  name: string;
  base: string;
  moves: readonly string[];
  adds: readonly string[];
}

export interface StageDef {
  id: string;
  name: string;
  boss: string;
  hazard?: unknown;
  mini: MiniBoss;
  ladder: readonly LadderFoe[];
}

export type BigFoeKind = "elite" | "mini" | "boss";

export interface BigFoeCall {
  at: number;
  kind: BigFoeKind;
}

export interface Front {
  from: number;
  sides: readonly string[];
}

export type BigFightKind = Exclude<BigFoeKind, "elite">;

export interface SwarmRules {
  at: number;
  cap: number;
  xpShare: number;
  sides: readonly string[];
}

export interface SideRules {
  eliteEvery: number;
  packScale: number;
}

export interface DefenseRules {
  seconds: number;
  calls: readonly BigFoeCall[];
  xpShare: Readonly<Record<BigFoeKind, number>>;
  swarm: SwarmRules;
  bigFightPace: number;
  sides: Readonly<Record<string, SideRules>>;
  eliteChestEvery: number;
  timeToKill: Readonly<Record<BigFightKind, number>>;
}

export interface ResonanceRules {
  blaze: {
    tickShare: number;
    tickSharePerRank: number;
    baseStacks: number;
    stacksPerRank: number;
    every: number;
    duration: number;
    wildfireRank: number;
  };
  frost: {
    baseHitsToFreeze: number;
    hitsPerRank: number;
    fewestHitsToFreeze: number;
    freeze: number;
    frozenTaken: number;
    frozenTakenPerRank: number;
    shatterRank: number;
  };
  storm: {
    chance: number;
    chancePerRank: number;
    share: number;
    sharePerRank: number;
    ranksPerTarget: number;
    overchargeRank: number;
  };
  venom: {
    takenPerStack: number;
    baseStacks: number;
    stacksPerRank: number;
    tickShare: number;
    every: number;
    duration: number;
    plagueRank: number;
  };
  void: {
    chance: number;
    chancePerRank: number;
    mostChance: number;
    share: number;
    sharePerRank: number;
    riftRank: number;
  };
}

export interface GrowthRules {
  skillMaxLevel: number;
  skillSlots: number;
  chargeDamage: number;
  evolvePartnerLevel: number;
  fusionRank: number;
}

export interface ShardDrop {
  eliteChance: number;
  minionChance: number;
}

export interface Game {
  heroes: readonly HeroDef[];
  stageOrder: readonly string[];
  stageTier: Readonly<Record<string, number>>;
  stages: Readonly<Record<string, StageDef>>;
  foeName(foe: string): string;
  shardDrop: ShardDrop;
  defense: DefenseRules;
  flyerToughness: number;
  maxLevel: number;
  growth: GrowthRules;
  resonance: ResonanceRules;
  boons: readonly unknown[];
  random(seed: number): Random;
  stageMods(stage: StageDef): StageMods;
  secondsAt(share: number): number;
  levelAtSecond(seconds: number): number;
  foesPerSecond(seconds: number): number;
  aliveCap(seconds: number): number;
  packSize(seconds: number): number;
  frontAt(seconds: number): Front;
  xpToReach(level: number): number;
  bandXp(from: number, to: number): number;
  bigFoeHp(level: number, kind: BigFightKind, mods: StageMods): number;
  bandDps(level: number): number;
  ladderChoices(
    ladder: readonly LadderFoe[],
    level: number,
    fits?: (foe: string) => boolean,
  ): readonly { foe: string; weight: number }[];
  ladderHp(entry: LadderFoe, mods: StageMods): number;
  flies(foe: string): boolean;
  bossAdds(foe: string): readonly string[];
  bandWave(level: number): number;
  freshBuild(): Build;
  cardCount(luck: number, random: Random): number;
  dealCards(
    hero: HeroDef,
    view: { build: Build; level: number; charged: boolean },
    random: Random,
    count: number,
    boons: readonly unknown[],
  ): Card[];
  picksBetween(from: number, to: number): number;
  skillSlotsAt(level: number): number;
  readyEvolutions(hero: HeroDef, build: Build): readonly string[];
  rollChest(hero: HeroDef, build: Build, wave: number, luck: number, random: Random, least: number): ChestReward[];
  computeStats(
    hero: HeroDef,
    level: number,
    rows: readonly StatRow[],
    bonus: object,
    stats: { cooldown: number },
  ): HeroStats;
  heldRows(hero: HeroDef, build: Build): readonly StatRow[];
  growthRows(build: Build): readonly StatRow[];
  pactPower(hero: HeroDef, build: Build): number;
  resonanceRanks(build: Build, hero: HeroDef): Ranks;
  resonanceStats(ranks: Ranks): { cooldown: number };
  activeFusions(ranks: Ranks): readonly string[];
}
