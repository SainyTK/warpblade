import { ascended, breakFoe, formRamp, own, strikeFoe, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { whirl } from "./whirlpool";

const THROWN_SECONDS = 0.45;
const CHAINED_SECONDS = 0.3;
const CRASH = { power: 1.2, breaks: 1, push: 150 } as const;
const CHAIN_SECONDS = 2;
export const CHAIN_MOST = 5;
const CHAIN_BREAK_AT = 3;
const WALL = 14;
const SKIP = { speed: 300, stuckAfter: 0.1, stagger: 0.12 } as const;

interface Flight {
  left: number;
  dir: number;
  chain: Set<Enemy>;
  lastX: number;
  stuck: number;
}

export interface CrashState {
  thrown: Map<Enemy, Flight>;
  chain: number;
  chainLeft: number;
}

export const freshCrash = (): CrashState => ({ thrown: new Map(), chain: 0, chainLeft: 0 });

export const crashChain = (): number => Math.min(CHAIN_MOST, own<CrashState>().chain);

export function throwFoe(foe: Enemy, dir: number, seconds = THROWN_SECONDS, chain = new Set<Enemy>()): void {
  if (foe.hp <= 0) {
    return;
  }
  chain.add(foe);
  own<CrashState>().thrown.set(foe, { left: seconds, dir: dir || hero.face, chain, lastX: foe.x, stuck: 0 });
}

function count(chain: Set<Enemy>): void {
  const state = own<CrashState>();
  state.chain = state.chainLeft > 0 ? state.chain + 1 : 1;
  state.chainLeft = CHAIN_SECONDS;
  if (tech("yu_mi_crash") > 1 && chain.size === CHAIN_BREAK_AT) {
    for (const foe of chain) {
      breakFoe(foe, 1);
    }
  }
}

function burstAt(x: number, y: number): void {
  const ramp = formRamp();
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: 44, life: 0.2 });
  vfx({ kind: "ring", x, y, ramp, radius: 26, life: 0.22, bend: 0.5 });
  shake(0.1, 1.6);
  sfx.crush();
}

function crash(foe: Enemy, other: Enemy, flight: Flight): void {
  const [ax, ay] = enemyCenter(foe);
  const [bx, by] = enemyCenter(other);
  burstAt((ax + bx) / 2, (ay + by) / 2);
  strikeFoe(foe, { power: CRASH.power, breaks: CRASH.breaks }, { kind: "core", move: "crash" });
  strikeFoe(
    other,
    { power: CRASH.power, breaks: CRASH.breaks, push: CRASH.push, around: true },
    {
      kind: "core",
      move: "crash",
      fromX: ax,
    },
  );
  if (tech("yu_mi_crash") > 0) {
    throwFoe(other, flight.dir, CHAINED_SECONDS, flight.chain);
  } else {
    flight.chain.add(other);
  }
  count(flight.chain);
  whirl([foe, other]);
}

const skips = (foe: Enemy): boolean => ascended("yu_skip") && foe.rank === "minion";

function walled(foe: Enemy, flight: Flight): boolean {
  const { left, right } = stageBounds();
  const atEdge = foe.x <= left + WALL || foe.x >= right - WALL;
  return (tech("yu_mi_white") > 1 && atEdge) || (skips(foe) && (atEdge || flight.stuck > SKIP.stuckAfter));
}

function flyOn(foe: Enemy, flight: Flight, dt: number): void {
  if (!skips(foe)) {
    flight.left -= dt;
    return;
  }
  const moved = (foe.x - flight.lastX) * flight.dir;
  flight.stuck = moved < SKIP.speed * dt * 0.2 ? flight.stuck + dt : 0;
  flight.lastX = foe.x;
  foe.vx = flight.dir * SKIP.speed;
  foe.stagger = Math.max(foe.stagger, SKIP.stagger);
}

function crashIntoWall(foe: Enemy, flight: Flight): void {
  const [x, y] = enemyCenter(foe);
  burstAt(x, y);
  strikeFoe(foe, { power: CRASH.power, breaks: CRASH.breaks }, { kind: "core", move: "crash" });
  count(flight.chain);
  whirl([foe]);
}

export function tickCrash(dt: number): void {
  const state = own<CrashState>();
  state.chainLeft = Math.max(0, state.chainLeft - dt);
  for (const [foe, flight] of state.thrown) {
    flyOn(foe, flight, dt);
    if (foe.hp <= 0 || flight.left <= 0) {
      state.thrown.delete(foe);
      continue;
    }
    if (walled(foe, flight)) {
      state.thrown.delete(foe);
      crashIntoWall(foe, flight);
      continue;
    }
    const body = enemyBox(foe);
    const other = game.enemies.find((e) => e.hp > 0 && !flight.chain.has(e) && boxHit(body, enemyBox(e)));
    if (other) {
      state.thrown.delete(foe);
      crash(foe, other, flight);
    }
  }
}
