import { pathToFileURL } from "node:url";
import { GAME_MODULES } from "../constants";
import type {
  BigFightKind,
  BigFoeCall,
  BigFoeKind,
  Game,
  Random,
  ResonanceRules,
  ShardDrop,
  SideRules,
  StageDef,
  StageMods,
  SwarmRules,
} from "../types/game";

type Fn = (...args: never[]) => unknown;

type ModuleExports = Record<string, unknown>;

type GameExports = Record<keyof typeof GAME_MODULES, ModuleExports>;

function checkedExports(bundle: Record<string, unknown>): GameExports {
  for (const [key, { path, names }] of Object.entries(GAME_MODULES)) {
    const module = bundle[key] as ModuleExports | undefined;
    for (const name of names) {
      if (module?.[name] === undefined) {
        throw new Error(`the game no longer exports ${name} from ${path}`);
      }
    }
  }
  return bundle as GameExports;
}

export async function loadGame(bundleFile: string): Promise<Game> {
  const loaded = checkedExports(await import(pathToFileURL(bundleFile).href));
  const fn = <T extends Fn>(module: Record<string, unknown>, name: string): T => module[name] as T;
  const value = <T>(module: Record<string, unknown>, name: string): T => module[name] as T;
  const Rng = value<new (seed: number) => Random>(loaded.rng, "Rng");
  const kindOf = fn<(foe: string) => { flies?: boolean }>(loaded.kinds, "kindOf");
  const bossProfile = fn<(foe: string) => { adds: readonly string[] } | null>(loaded.bossFight, "bossProfile");
  const stageModsOf = fn<(stage: StageDef, hyper: boolean) => StageMods>(loaded.stageArc, "stageMods");
  const pactTotals = fn<(hero: unknown, build: unknown) => { power: number }>(loaded.pacts, "pactTotals");
  const resonanceRanks = fn<(build: unknown, hero: unknown, arts: unknown) => ReturnType<Game["resonanceRanks"]>>(
    loaded.ranks,
    "resonanceRanks",
  );
  const sideStyle = value<Record<string, SideRules>>(loaded.defense, "SIDE_STYLE");
  const charge = value<{ damage: number }>(loaded.growth, "CHARGE_RANK");
  const enemies = value<Record<string, { name: string } | undefined>>(loaded.enemies, "ENEMIES");
  const expectedDamage = fn<(level: number) => number>(loaded.stageArc, "expectedDamage");
  const heroDpsAtLevel1 = value<number>(loaded.arc, "HERO_DPS_AT_LEVEL_1");

  return {
    heroes: value(loaded.roster, "CHARACTERS"),
    stageOrder: value(loaded.graph, "STAGE_ORDER"),
    stageTier: value(loaded.graph, "STAGE_TIER"),
    stages: value(loaded.stages, "STAGES"),
    foeName: (foe) => enemies[foe]?.name ?? foe,
    shardDrop: value<ShardDrop>(loaded.vitals, "SHARD_DROP"),
    defense: {
      seconds: value(loaded.defense, "DEFENSE_SECONDS"),
      calls: value<readonly BigFoeCall[]>(loaded.defense, "BIG_FOE_CALLS"),
      xpShare: value<Record<BigFoeKind, number>>(loaded.defense, "BIG_FOE_XP_SHARE"),
      swarm: value<SwarmRules>(loaded.defense, "SWARM"),
      bigFightPace: value(loaded.defense, "BIG_FIGHT_PACE"),
      sides: sideStyle,
      eliteChestEvery: value<{ eliteEvery: number }>(loaded.defense, "STAGE_CHEST").eliteEvery,
      timeToKill: value<Record<BigFightKind, number>>(loaded.arc, "TIME_TO_KILL"),
    },
    flyerToughness: value(loaded.arc, "FLYER_TOUGHNESS"),
    maxLevel: value(loaded.growth, "MAX_LEVEL"),
    growth: {
      skillMaxLevel: value(loaded.growth, "SKILL_MAX_LEVEL"),
      skillSlots: value(loaded.growth, "SKILL_SLOTS"),
      chargeDamage: charge.damage,
      evolvePartnerLevel: value(loaded.growth, "EVOLVE_PARTNER_LEVEL"),
      fusionRank: value(loaded.resonance, "FUSION_RANK"),
    },
    resonance: {
      blaze: value<ResonanceRules["blaze"]>(loaded.resonance, "BLAZE"),
      frost: value<ResonanceRules["frost"]>(loaded.resonance, "FROST"),
      storm: value<ResonanceRules["storm"]>(loaded.resonance, "STORM"),
      venom: value<ResonanceRules["venom"]>(loaded.resonance, "VENOM"),
      void: value<ResonanceRules["void"]>(loaded.resonance, "VOID"),
    },
    boons: value(loaded.boons, "BOONS"),
    random: (seed) => new Rng(seed),
    stageMods: (stage) => stageModsOf(stage, false),
    secondsAt: fn(loaded.clock, "secondsAt"),
    levelAtSecond: fn(loaded.clock, "levelAtSecond"),
    foesPerSecond: fn(loaded.clock, "foesPerSecond"),
    aliveCap: fn(loaded.clock, "aliveCap"),
    packSize: fn(loaded.clock, "packSize"),
    frontAt: fn(loaded.clock, "frontAt"),
    xpToReach: (level) => fn<(level: number, arena: boolean) => number>(loaded.progression, "xpToReach")(level, false),
    bandXp: fn(loaded.stageArc, "bandXp"),
    bigFoeHp: fn(loaded.stageArc, "bigFoeHp"),
    bandDps: (level) => heroDpsAtLevel1 * expectedDamage(level),
    ladderChoices: fn(loaded.ladder, "ladderChoices"),
    ladderHp: fn(loaded.stageArc, "ladderHp"),
    flies: (foe) => kindOf(foe).flies === true,
    bossAdds: (foe) => bossProfile(foe)?.adds ?? [],
    bandWave: fn(loaded.stageArc, "bandWave"),
    freshBuild: fn(loaded.build, "freshBuild"),
    cardCount: fn(loaded.cards, "cardCount"),
    dealCards: fn(loaded.cards, "dealCards"),
    picksBetween: fn(loaded.supply, "picksBetween"),
    skillSlotsAt: fn(loaded.supply, "skillSlots"),
    readyEvolutions: fn(loaded.skills, "readyEvolutions"),
    rollChest: fn(loaded.chests, "rollChest"),
    computeStats: fn(loaded.stats, "computeStats"),
    heldRows: fn(loaded.skills, "heldRows"),
    growthRows: fn(loaded.skills, "growthRows"),
    pactPower: (hero, held) => pactTotals(hero, held).power,
    resonanceRanks: (held, hero) => resonanceRanks(held, hero, value(loaded.arts, "ARTS")),
    resonanceStats: fn(loaded.ranks, "resonanceStats"),
    activeFusions: fn(loaded.ranks, "activeFusions"),
  };
}
