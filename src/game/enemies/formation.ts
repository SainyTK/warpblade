import { FORMATION as F } from "../../constants/formation";
import type { Enemy } from "../../types/enemy";
import { clamp } from "../../utils/math";
import { isRiftGate } from "../../utils/riftGate";
import { bigFoeStands, clampStageX, crystalAlone, isAdventure, stageAreaShare, stageRunId } from "../adventure";
import { heroSlot } from "../coopHooks";
import { besiegingFoe } from "../foeTarget";
import { game, hero, rng } from "../state";
import { enemyHalfWidth } from "./enemy";
import { kindOf } from "./kinds";

type Target = number | "crystal";

interface Post {
  target: Target;
  targetX: number;
  distance: number;
  lane: number;
  half: number;
  turn: number;
  acting: boolean;
  restsUntil: number;
}

const posts = new WeakMap<Enemy, Post>();
const grantAt = new Map<Target, number>();
let beatAt = 0;
let formedFor: number | null = null;

function freshRun(): void {
  if (stageRunId() === formedFor) return;
  formedFor = stageRunId();
  grantAt.clear();
  beatAt = 0;
}

const inRanks = (e: Enemy): boolean => e.rank === "minion" && !isRiftGate(e);

const resting = (e: Enemy): boolean => e.state === kindOf(e.type).rest;

const steadyOnFeet = (e: Enemy): boolean => !e.air && e.stun <= 0 && e.stagger <= 0 && e.frozen <= 0 && e.shock <= 0;

function postOf(e: Enemy): Post {
  const known = posts.get(e);
  if (known) return known;
  const fresh: Post = {
    target: heroSlot(),
    targetX: hero.x,
    distance: 0,
    lane: 0,
    half: enemyHalfWidth(e),
    turn: 0,
    acting: false,
    restsUntil: 0,
  };
  posts.set(e, fresh);
  return fresh;
}

export const foeTempo = (e: Enemy): number => (inRanks(e) && resting(e) ? 1 + F.tempo * Math.sin(e.seed * 12.9) : 1);

export function takePost(e: Enemy): void {
  const post = postOf(e);
  post.target = besiegingFoe() ? "crystal" : heroSlot();
  post.targetX = hero.x;
}

export function coolDown(e: Enemy, seconds: number): void {
  const left = e.cd - seconds;
  e.cd = inRanks(e) && postOf(e).turn <= 0 ? Math.max(F.heldCooldown, left) : left;
}

export function holdPost(e: Enemy, from: number, dt: number): void {
  if (!inRanks(e) || !resting(e)) return;
  const post = postOf(e);
  if (post.turn > 0 || post.distance <= 0) return;
  const side = Math.sign(from - post.targetX) || (e.seed > 4.5 ? 1 : -1);
  const gap = Math.abs(from - post.targetX);
  const want = post.distance + F.sway * Math.sin(game.t * F.swayPace + e.seed * 7);
  if (kindOf(e.type).flies) {
    if (gap > want + F.engage) return;
    e.x = clampStageX(from + clamp(post.targetX + side * want - from, -F.hover * dt, F.hover * dt), 10);
    e.y += post.lane * F.lanePull * dt;
    return;
  }
  if (Math.abs(e.x - post.targetX) >= want) return;
  const away = gap < want ? Math.min(want, gap + F.backstep * dt) : want;
  e.x = clampStageX(post.targetX + side * away, 10);
  e.vx = 0;
}

function turnsAllowed(target: Target): number {
  if (target === "crystal" && crystalAlone()) return F.turnsAtCrystalAlone;
  if (!isAdventure()) {
    const { base, every, most } = F.turnsByWave;
    return Math.min(most, base + Math.floor(game.wave / every));
  }
  if (bigFoeStands()) return F.turnsBesideBigFoe;
  const share = stageAreaShare();
  return F.turnsByShare.reduce(
    (turns, [from, count]) => (share >= from ? count : turns),
    F.turnsByShare[0][1] as number,
  );
}

function ageTurn(e: Enemy, post: Post, dt: number): void {
  if (!resting(e)) {
    post.acting = true;
    return;
  }
  if (post.acting) {
    post.acting = false;
    post.turn = 0;
    post.restsUntil = game.t + F.turnRest;
    return;
  }
  if (post.turn <= 0) return;
  post.turn -= dt;
  if (post.turn <= 0) post.restsUntil = game.t + F.turnRest;
}

function placeLine(line: Enemy[], reach: number, flies: boolean): void {
  const between = flies ? F.between.flyer : F.between.walker;
  let edge = reach;
  line.forEach((e, i) => {
    const post = postOf(e);
    if (i === F.frontRank) edge += F.rankGap;
    post.distance = Math.min(F.farthest, edge + post.half);
    post.lane = flies ? F.lanes[i % F.lanes.length] : 0;
    edge += post.half * 2 * F.shoulder + between;
  });
}

function placeRanks(target: Target, foes: Enemy[]): void {
  const reach = target === "crystal" ? F.reach.crystal : F.reach.hero;
  const gap = (e: Enemy): number => Math.abs(e.x - postOf(e).targetX);
  const sorted = [...foes].sort((a, b) => gap(a) - gap(b));
  for (const side of [-1, 1]) {
    for (const flies of [false, true]) {
      const line = sorted.filter(
        (e) => kindOf(e.type).flies === flies && (e.x < postOf(e).targetX ? -1 : 1) === side && postOf(e).turn <= 0,
      );
      placeLine(line, reach, flies);
    }
  }
}

function grantTurn(target: Target, foes: Enemy[]): void {
  if (game.t < (grantAt.get(target) ?? 0) && (grantAt.get(target) ?? 0) - game.t < 1) return;
  const taken = foes.filter((e) => postOf(e).turn > 0 || postOf(e).acting).length;
  if (taken >= turnsAllowed(target)) return;
  const ready = foes.filter((e) => {
    const post = postOf(e);
    if (post.turn > 0 || post.acting || game.t < post.restsUntil) return false;
    return steadyOnFeet(e) && e.cd <= F.readyWithin && Math.abs(e.x - post.targetX) < F.engage;
  });
  if (!ready.length) return;
  const next = ready.reduce((best, e) => (postOf(e).restsUntil < postOf(best).restsUntil ? e : best));
  postOf(next).turn = F.turnSeconds;
  grantAt.set(target, game.t + rng.range(F.grantGap.least, F.grantGap.most));
}

export function updateFormation(dt: number): void {
  freshRun();
  const ranks = game.enemies.filter(inRanks);
  for (const e of ranks) ageTurn(e, postOf(e), dt);
  if (game.t < beatAt && beatAt - game.t <= F.beat) return;
  beatAt = game.t + F.beat;
  const byTarget = new Map<Target, Enemy[]>();
  for (const e of ranks) {
    const { target } = postOf(e);
    const group = byTarget.get(target);
    if (group) group.push(e);
    else byTarget.set(target, [e]);
  }
  for (const [target, foes] of byTarget) {
    placeRanks(target, foes);
    grantTurn(target, foes);
  }
}

/** this foe attacks next, whoever's turn it was: it was pressed too far */
export function giveTurn(e: Enemy): void {
  if (!inRanks(e)) {
    return;
  }
  const post = postOf(e);
  post.turn = F.turnSeconds;
  post.restsUntil = 0;
}
