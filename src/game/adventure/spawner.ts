import {
  BELOW_RIFT_DISTANCE,
  BIG_FIGHT_ALIVE_CAP,
  BIG_FIGHT_PACE,
  COOP_ALIVE_CAP_SCALE,
  FIELD,
  FRONTS,
  type Front,
  OPENING_WAVES,
  SIDE_STYLE,
  SIDE_WARNING_SECONDS,
  SKY_RIFT_DISTANCE,
  SURGING_SIDE_SHARE,
  SWARM,
  THIN_FIELD_HASTE,
  WAVE_JITTER,
} from "../../constants/defense";
import { FOE_ROOM } from "../../constants/formation";
import { RIFT_GATE } from "../../constants/riftGate";
import { SWARM_TOUGHNESS } from "../../constants/stageArc";
import { sfx } from "../../services/audio";
import type { LadderFoe } from "../../types/campaign";
import type { DefenseSide } from "../../types/defense";
import type { Enemy, EnemyType } from "../../types/enemy";
import {
  aliveCap,
  foesPerSecond,
  frontAt,
  levelAtSecond,
  levelAtShare,
  packSize,
  secondsAt,
  shareAt,
  thinField,
} from "../../utils/defenseClock";
import { ladderChoices, pickLadderFoe } from "../../utils/ladder";
import { clamp } from "../../utils/math";
import { isRiftGate } from "../../utils/riftGate";
import { sidesText } from "../../utils/sidesText";
import { bandXp, foeStrength, xpBudget } from "../../utils/stageArc";
import { showBanner } from "../banners";
import { coop } from "../coopHooks";
import { createGateArrival } from "../effects/gateArrival";
import { createRift } from "../effects/rift";
import { enemyHalfWidth } from "../enemies/enemy";
import { kindOf } from "../enemies/kinds";
import { game } from "../state";
import { shake } from "../world";
import { bigFoeStands, type Defense, defense, type Swarm } from "./defense";
import { claimFoe, stageFoe, stageFoeHp } from "./foes";
import { openLiveSides, standingGate, updateGates } from "./gates";

const PACK_STAGGER = 0.35;
const PACK_SPREAD = 10;
const SIDE_BANNER = 2;
const SWARM_BANNER = 3;
const SWARM_SHAKE = { time: 0.7, amp: 5 } as const;

function rungLevel(run: Defense, level: number, back: number): number {
  const rungs = [...new Set(run.stage.ladder.map((entry) => entry.level).filter((l) => l <= level))].sort(
    (a, b) => b - a,
  );
  return rungs[Math.min(back, rungs.length - 1)] ?? level;
}

const standing = (foe: EnemyType): number => game.enemies.filter((e) => e.type === foe && e.hp > 0).length;

const roomInLadder = (run: Defense, sent: readonly EnemyType[]): LadderFoe[] =>
  run.stage.ladder.filter(
    ({ foe, most }) => most === undefined || standing(foe) + sent.filter((other) => other === foe).length < most,
  );

export function ladderFoeFor(
  run: Defense,
  level: number,
  flies: boolean,
  back = 0,
  sent: readonly EnemyType[] = [],
): EnemyType {
  const at = rungLevel(run, level, back);
  const ladder = roomInLadder(run, sent);
  const fitting = ladderChoices(ladder, at, (foe) => kindOf(foe).flies === flies);
  const choices = fitting.length ? fitting : ladderChoices(ladder, at);
  return pickLadderFoe(choices, run.random.next());
}

const roomOf = (e: Enemy): number => clamp((2 * enemyHalfWidth(e)) / FOE_ROOM.share, 1, FOE_ROOM.most);

const alive = (): number =>
  game.enemies.filter((e) => e.hp > 0 && !isRiftGate(e)).reduce((room, e) => room + roomOf(e), 0) +
  game.fx.filter((f) => f.rift).length;

const roomCap = (cap: number): number => cap * (coop() ? COOP_ALIVE_CAP_SCALE : 1);

const mostAlive = (run: Defense): number => (bigFoeStands(run) ? BIG_FIGHT_ALIVE_CAP : aliveCap(run.elapsed));

const fieldFull = (run: Defense): boolean => alive() >= roomCap(mostAlive(run));

function chooseSides(run: Defense, front: Front): DefenseSide[] {
  const opening = OPENING_WAVES[run.fronts.waves++];
  if (opening?.every((side) => front.sides.includes(side))) return [...opening];
  if (front.openAtOnce >= front.sides.length) return [...front.sides];
  const fresh = front.sides.filter((side) => !run.fronts.silenced.has(side));
  const from = fresh.length >= front.openAtOnce ? fresh : front.sides;
  return run.random.shuffle([...from]).slice(0, front.openAtOnce);
}

const nextAt = (run: Defense, share: number | undefined): number =>
  share
    ? run.elapsed + secondsAt(share) * run.random.range(WAVE_JITTER.least, WAVE_JITTER.most)
    : Number.POSITIVE_INFINITY;

function openFront(run: Defense, index: number): void {
  const front = FRONTS[index];
  const fronts = run.fronts;
  fronts.index = index;
  fronts.open = fronts.next ?? chooseSides(run, front);
  fronts.next = null;
  fronts.silenced.clear();
  fronts.turnAt = nextAt(run, front.turnEvery);
  fronts.surging = null;
  fronts.surgeOwed = false;
  fronts.surgeAt = nextAt(run, front.surgeEvery);
  showBanner(`Foes from ${sidesText(fronts.open)}`, SIDE_BANNER, "threat");
  sfx.surge();
}

const sameSides = (a: readonly DefenseSide[], b: readonly DefenseSide[]): boolean =>
  a.length === b.length && a.every((side) => b.includes(side));

function turnFronts(run: Defense, front: Front): void {
  const fronts = run.fronts;
  if (!fronts.next && run.elapsed >= fronts.turnAt - SIDE_WARNING_SECONDS) {
    const next = chooseSides(run, front);
    if (sameSides(next, fronts.open) && !fronts.silenced.size) {
      fronts.turnAt = nextAt(run, front.turnEvery);
      return;
    }
    fronts.next = next;
    showBanner(`Next from ${sidesText(next)}`, SIDE_BANNER, "threat");
  }
  if (fronts.next && run.elapsed >= fronts.turnAt) {
    fronts.open = fronts.next;
    fronts.next = null;
    fronts.silenced.clear();
    fronts.turnAt = nextAt(run, front.turnEvery);
    sfx.surge();
  }
}

function surgeFronts(run: Defense, front: Front): void {
  const fronts = run.fronts;
  if (run.elapsed < fronts.surgeAt) return;
  if (fieldFull(run)) return;
  fronts.surging = run.random.pick(front.sides);
  fronts.silenced.delete(fronts.surging);
  fronts.surgeOwed = true;
  fronts.surgeAt = nextAt(run, front.surgeEvery);
  showBanner(`${SIDE_STYLE[fronts.surging].label} surges`, SIDE_BANNER, "threat");
  sfx.surge();
}

function warnNextFront(run: Defense, coming: Front): void {
  const fronts = run.fronts;
  fronts.next = chooseSides(run, coming);
  showBanner(`Next from ${sidesText(fronts.next)}`, SIDE_BANNER, "threat");
}

function moveFronts(run: Defense): void {
  const front = frontAt(run.elapsed);
  const index = FRONTS.indexOf(front);
  if (index !== run.fronts.index) {
    openFront(run, index);
    return;
  }
  const coming = FRONTS[index + 1];
  if (coming && !run.fronts.next && run.elapsed >= secondsAt(coming.from) - SIDE_WARNING_SECONDS)
    warnNextFront(run, coming);
  if (front.turnEvery) turnFronts(run, front);
  if (front.surgeEvery) surgeFronts(run, front);
}

export function updateFronts(run: Defense): void {
  moveFronts(run);
  updateGates(run);
}

function packSide(run: Defense): DefenseSide | null {
  const { surging, silenced } = run.fronts;
  const surges = surging !== null && !silenced.has(surging);
  if (surges && run.random.chance(SURGING_SIDE_SHARE)) return surging;
  const live = openLiveSides(run);
  return live.length ? run.random.pick(live) : null;
}

function spawnX(run: Defense, side: DefenseSide): number {
  const { width, center } = run.field;
  if (side === "west") return FIELD.edgeInset;
  if (side === "east") return width - FIELD.edgeInset;
  const reach = side === "sky" ? SKY_RIFT_DISTANCE : BELOW_RIFT_DISTANCE;
  const way = run.random.chance(0.5) ? -1 : 1;
  return center + way * run.random.range(reach.near, reach.far);
}

function eliteNext(run: Defense, side: DefenseSide): boolean {
  const every = SIDE_STYLE[side].eliteEvery;
  run.sideFoes[side]++;
  const sideElite = every > 0 && run.sideFoes[side] % every === 0;
  const total = run.sideFoes.west + run.sideFoes.east + run.sideFoes.sky + run.sideFoes.below;
  return sideElite || total % run.mods.eliteEvery === 0;
}

function sendPack(
  run: Defense,
  side: DefenseSide,
  soloSize: number,
  xpTotal: number,
  rungsBack?: number,
  toughness = 1,
): void {
  const style = SIDE_STYLE[side];
  const level = levelAtSecond(run.elapsed);
  const back = rungsBack ?? style.rungsBack;
  const solo: EnemyType[] = [];
  while (solo.length < soloSize) {
    solo.push(ladderFoeFor(run, level, style.flies, back, solo));
  }
  const sent = coop()?.scaleFoes(solo) ?? solo;
  const chosen = sent.map(() => eliteNext(run, side));
  const twins = run.mods.elitePairs ? sent.filter((_, i) => chosen[i]) : [];
  const foes = [...sent, ...twins];
  const elites = [...chosen, ...twins.map(() => true)];
  const xp = xpBudget(
    xpTotal,
    foes.map((type, i) => foeStrength(stageFoeHp(type, level, elites[i], run.mods, toughness), level, run.mods)),
  );
  const gate = standingGate(run, side);
  const x = gate?.x ?? spawnX(run, side);
  const spread = gate ? RIFT_GATE.packSpread : PACK_SPREAD;
  foes.forEach((type, i) => {
    const rift = kindOf(type).rift;
    const y = rift.y();
    const at = x + run.random.range(-spread, spread);
    const delay = i * PACK_STAGGER;
    const arrive = (): void => {
      claimFoe(stageFoe(type, at, y, level, xp[i], elites[i], toughness));
    };
    run.foesSpawned++;
    game.fx.push(
      gate ? createGateArrival(gate, delay, arrive) : createRift(at, rift.riftY(y), rift.height, delay, arrive),
    );
  });
}

const packSizeFor = (run: Defense, side: DefenseSide): number =>
  Math.max(1, Math.round(packSize(run.elapsed) * SIDE_STYLE[side].packScale));

function tearOpen(run: Defense): void {
  for (const side of SWARM.sides) run.fronts.silenced.delete(side);
  const from = levelAtShare(SWARM.at);
  run.swarm = { xpLeft: bandXp(from, levelAtShare(SWARM.at + SWARM.xpShare)), pourIn: 0 };
  showBanner(SWARM.banner, SWARM_BANNER, "alarm");
  shake(SWARM_SHAKE.time, SWARM_SHAKE.amp);
  sfx.bossRoar();
  sfx.surge();
}

function pourSwarm(run: Defense, swarm: Swarm, dt: number): void {
  swarm.pourIn -= dt;
  if (swarm.pourIn > 0) return;
  swarm.pourIn = SWARM.every;
  const cap = roomCap(SWARM.cap);
  if (alive() >= cap) {
    run.swarm = "poured";
    return;
  }
  const sides = SWARM.sides.filter((s) => !run.fronts.silenced.has(s));
  if (!sides.length) {
    run.swarm = "poured";
    return;
  }
  const side = run.random.pick(sides);
  const size = packSizeFor(run, side);
  const xp = (swarm.xpLeft * size) / cap;
  swarm.xpLeft -= xp;
  sendPack(run, side, size, xp, SWARM.rungsBack, SWARM_TOUGHNESS);
}

function sendTimedPack(run: Defense, side: DefenseSide): void {
  const size = packSizeFor(run, side);
  const interval = size / (foesPerSecond(run.elapsed) * run.mods.crowd * (bigFoeStands(run) ? BIG_FIGHT_PACE : 1));
  run.packIn = interval;
  if (fieldFull(run)) return;
  const until = Math.max(run.xpPaidTo, run.elapsed + interval * (run.leg?.rate ?? 1));
  const xp = bandXp(levelAtSecond(run.xpPaidTo), levelAtSecond(until));
  run.xpPaidTo = until;
  sendPack(run, side, size, xp);
}

function sendSurgePack(run: Defense): boolean {
  const { surging, surgeOwed } = run.fronts;
  if (!surgeOwed || !surging) return false;
  run.fronts.surgeOwed = false;
  sendTimedPack(run, surging);
  return true;
}

export function updateSpawns(run: Defense, dt: number): void {
  if (!run.swarm && shareAt(run.elapsed) >= SWARM.at) tearOpen(run);
  if (sendSurgePack(run)) return;
  if (run.swarm && run.swarm !== "poured") {
    pourSwarm(run, run.swarm, dt);
    return;
  }
  const thin = !bigFoeStands(run) && alive() < roomCap(thinField(run.elapsed));
  run.packIn -= dt * (thin ? THIN_FIELD_HASTE : 1);
  if (run.packIn > 0) return;
  const side = packSide(run);
  if (side) sendTimedPack(run, side);
}

export const openSides = (): readonly DefenseSide[] => (defense ? openLiveSides(defense) : []);
export const nextSides = (): readonly DefenseSide[] => defense?.fronts.next ?? [];
