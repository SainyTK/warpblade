import {
  BIG_FOE_CALLS,
  type BigFoeCall,
  CRYSTAL,
  CRYSTAL_WARD,
  DEFENSE_SECONDS,
  STAGE_CHEST,
  SWARM,
} from "../../constants/defense";
import { stageSeed } from "../../services/stageSeed";
import { STAGES } from "../../stages";
import { runRates } from "../../store/meta";
import type { StageDef, StageId } from "../../types/campaign";
import type { CrystalWatch, DefenseSide } from "../../types/defense";
import type { Enemy } from "../../types/enemy";
import type { LegPlan } from "../../types/journey";
import { lookShareAt, secondsLeft } from "../../utils/defenseClock";
import { Rng } from "../../utils/rng";
import { type StageMods, stageMods } from "../../utils/stageArc";
import { inAnyView } from "../../utils/views";
import { heroSlot } from "../coopHooks";
import { buildField, type Field } from "./field";
import { legCalls, legGoal } from "./legRules";

export interface Crystal {
  x: number;
  hp: number;
  max: number;
  flash: number;
  lastHitAt: number;
  siegeAt: number;
  struckBy: WeakMap<Enemy, number>;
  blowTimes: number[];
  glance: number;
  glanceSide: number;
  struckSide: number;
  charge: number;
}

export const GATE_SIDES = ["west", "east"] as const;
export type GateSide = (typeof GATE_SIDES)[number];

export interface Fronts {
  index: number;
  waves: number;
  open: DefenseSide[];
  next: DefenseSide[] | null;
  turnAt: number;
  surging: DefenseSide | null;
  surgeAt: number;
  surgeOwed: boolean;
  silenced: Set<DefenseSide>;
}

export type DefenseEnd = "held" | "shattered";

export interface BigFoeOnField {
  foe: Enemy;
  kind: BigFoeCall["kind"];
}

/** the swarm while it pours in: the experience its packs still carry, and seconds to the next pack */
export interface Swarm {
  xpLeft: number;
  pourIn: number;
}

export interface Defense {
  id: number;
  leg: LegPlan | null;
  calls: readonly BigFoeCall[];
  gatesBroken: number;
  random: Rng;
  stage: StageDef;
  hyper: boolean;
  mods: StageMods;
  field: Field;
  elapsed: number;
  end: DefenseEnd | null;
  endIn: number;
  crystal: Crystal;
  fronts: Fronts;
  gates: Map<GateSide, Enemy>;
  packIn: number;
  xpPaidTo: number;
  sideFoes: Record<DefenseSide, number>;
  bigFoeCall: number;
  bigFoeArriving: boolean;
  bigFoes: BigFoeOnField[];
  bigFoesDefeated: number;
  elitesDefeated: number;
  miniDefeated: boolean;
  bossDefeated: boolean;
  band: number;
  foesSpawned: number;
  foesDefeated: number;
  damage: number;
  cameras: Map<number, number>;
  pickIn: number | null;
  authored: WeakSet<Enemy>;
  /** none before the rifts tear open, then pouring, then poured */
  swarm: Swarm | "poured" | null;
}

export let defense: Defense | null = null;
let lastRunId = 0;

export function resetAdventure(): void {
  defense = null;
}

function freshCrystal(x: number, share = 1): Crystal {
  const hp = Math.round(CRYSTAL.hp * runRates().crystalHp);
  return {
    x,
    hp: hp * share,
    max: hp,
    flash: 0,
    lastHitAt: Number.NEGATIVE_INFINITY,
    siegeAt: Number.NEGATIVE_INFINITY,
    struckBy: new WeakMap(),
    blowTimes: [],
    glance: 0,
    glanceSide: 1,
    struckSide: 1,
    charge: 0,
  };
}

export function beginAdventure(stageId: StageId, hyper: boolean, leg: LegPlan | null = null): void {
  const random = new Rng(stageSeed());
  const stage = STAGES[stageId];
  const field = buildField(stage.areas[0]);
  defense = {
    id: ++lastRunId,
    leg,
    calls: leg ? legCalls(leg) : BIG_FOE_CALLS,
    gatesBroken: 0,
    random,
    stage,
    hyper,
    mods: stageMods(stage, hyper, runRates()),
    field,
    elapsed: 0,
    end: null,
    endIn: 0,
    crystal: freshCrystal(field.center, leg?.crystalShare),
    fronts: {
      index: -1,
      waves: 0,
      open: [],
      next: null,
      turnAt: 0,
      surging: null,
      surgeAt: 0,
      surgeOwed: false,
      silenced: new Set(),
    },
    gates: new Map(),
    packIn: 0,
    xpPaidTo: 0,
    sideFoes: { west: 0, east: 0, sky: 0, below: 0 },
    bigFoeCall: 0,
    bigFoeArriving: false,
    bigFoes: [],
    bigFoesDefeated: 0,
    elitesDefeated: 0,
    miniDefeated: false,
    bossDefeated: false,
    band: 1,
    foesSpawned: 0,
    foesDefeated: 0,
    damage: 0,
    cameras: new Map(),
    pickIn: null,
    authored: new WeakSet(),
    swarm: leg && leg.from >= SWARM.at * DEFENSE_SECONDS ? "poured" : null,
  };
}

export const stageRunId = (): number | null => defense?.id ?? null;
export const isAdventure = (): boolean => defense !== null;
export const currentStage = (): StageDef | null => defense?.stage ?? null;
export const stageBoss = (): Enemy | null => defense?.bigFoes.at(-1)?.foe ?? null;
export const bigFoeStands = (run: Defense | null = defense): boolean =>
  run?.bigFoes.some((entry) => entry.kind !== "elite") ?? false;
export const surgeReady = (run: Defense): boolean => run.crystal.charge >= 1;
export const stageBand = (): number => defense?.band ?? 1;
export const stageCameraX = (slot: number): number => defense?.cameras.get(slot) ?? 0;
export const heroCameraX = (): number => stageCameraX(heroSlot());
export const stageViews = (): number[] => (defense?.cameras.size ? [...defense.cameras.values()] : [0]);
export const inStageView = (x: number, margin: number): boolean => inAnyView(stageViews(), x, margin);
export const stageSeconds = (): number => defense?.elapsed ?? 0;
export function stageSecondsLeft(): number {
  const leg = defense?.leg;
  if (!leg) return secondsLeft(defense?.elapsed ?? 0);
  return leg.rate > 0 ? Math.max(0, leg.to - (defense?.elapsed ?? 0)) / leg.rate : 0;
}
export const stageWon = (): boolean => defense?.end === "held";
export const crystalShattered = (): boolean => defense?.end === "shattered";

export function stageWhere(): string {
  if (!defense) return "";
  const minute = Math.min(DEFENSE_SECONDS / 60, Math.floor(defense.elapsed / 60) + 1);
  return `${defense.stage.name}, minute ${minute}`;
}

export const stageStatus = (): string => defense?.stage.name ?? "";
export const stageLookShare = (): number => lookShareAt(defense?.elapsed ?? 0);

export interface CrystalView {
  x: number;
  share: number;
  low: boolean;
  flash: number;
  shattered: boolean;
  struckAt: number;
  siegeAt: number;
  glance: number;
  glanceSide: number;
  struckSide: number;
  charge: number;
  ready: boolean;
}

export function crystalView(): CrystalView | null {
  if (!defense) return null;
  const { x, hp, max, flash, lastHitAt, siegeAt, glance, glanceSide, struckSide, charge } = defense.crystal;
  const share = Math.max(0, hp) / max;
  return {
    x,
    share,
    low: share <= CRYSTAL.lowShare,
    flash: flash / CRYSTAL.flashSeconds,
    shattered: defense.end === "shattered",
    struckAt: lastHitAt,
    siegeAt,
    glance: glance / CRYSTAL_WARD.seconds,
    glanceSide,
    struckSide,
    charge,
    ready: surgeReady(defense) && !defense.end,
  };
}

const STRUCK_SECONDS = 0.3;

export function crystalWatch(now: number): CrystalWatch | null {
  const view = crystalView();
  if (!view || !defense) return null;
  return {
    share: view.share,
    low: view.low,
    struck: now - view.struckAt < STRUCK_SECONDS,
    secondsLeft: stageSecondsLeft(),
    charge: view.charge,
    ready: view.ready,
    gates: defense.gates.size,
    goal: legGoal(defense),
  };
}

export const stageAreaShare = (): number => (defense ? Math.min(1, defense.elapsed / DEFENSE_SECONDS) : 0);

export function stageProgress() {
  return {
    stage: defense?.stage.id ?? "prologue",
    hyper: defense?.hyper ?? false,
    bigFoesDefeated: defense?.bigFoesDefeated ?? 0,
    miniDefeated: defense?.miniDefeated ?? false,
    foesDefeated: defense?.foesDefeated ?? 0,
    foesTotal: Math.max(1, defense?.foesSpawned ?? 1),
    damageCoverage: Math.min(1, (defense?.damage ?? 0) / Math.max(1, defense?.foesSpawned ?? 1)),
    distance: stageAreaShare(),
    parSeconds: DEFENSE_SECONDS,
  };
}

/** a fallen elite leaves a chest: outside a stage always, in a stage when it was called or every few elites */
export function eliteLeavesChest(enemy: Enemy): boolean {
  if (!defense) return true;
  if (defense.bigFoes.some((entry) => entry.foe === enemy)) return true;
  defense.elitesDefeated++;
  return defense.elitesDefeated % Math.max(1, Math.round(STAGE_CHEST.eliteEvery / runRates().chests)) === 0;
}

const MINUTE = 60;
const NO_MODS: Pick<StageMods, "coins" | "heartChance" | "heroGravity" | "throws"> = {
  coins: 1,
  heartChance: 1,
  heroGravity: 1,
  throws: 1,
};
export function stagePace(): number {
  if (!defense) return 1;
  const { pace, quickens } = defense.mods;
  return pace * (1 + quickens * ((defense.elapsed % MINUTE) / MINUTE));
}
export const stageAirPull = (): number => (defense?.mods ?? NO_MODS).heroGravity;
export const stageThrows = (): number => (defense?.mods ?? NO_MODS).throws;
export const stageCoinRate = (): number => (defense?.mods ?? NO_MODS).coins;
export const stageHeartRate = (): number => (defense?.mods ?? NO_MODS).heartChance;
