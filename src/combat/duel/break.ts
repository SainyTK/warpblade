import { BREAK_BAR, BROKEN, ENERGY } from "../../constants/duel";
import { bossBroken, bossOpen } from "../../game/bossFight";
import { cue } from "../../game/cue";
import { enemyBox, enemyCenter } from "../../game/enemies/enemy";
import { kindOf } from "../../game/enemies/kinds";
import { feat } from "../../game/feat";
import { game, hero } from "../../game/state";
import { hitStop } from "../../game/world";
import { sfx } from "../../services/audio";
import type { Enemy } from "../../types/enemy";
import { RAMPS, vfx } from "../../vfx";
import { giveEnergy } from "../meters";
import { ownBreakBar, roleOf } from "./roleOf";
import { breakBar } from "./state";

const WORD_LIFT = 8;
const BREAK_STOP = 0.09;
const BREAK_SLOW = 0.16;

export const isBroken = (e: Enemy): boolean => e.duel.broken > 0;

function shatterGuard(e: Enemy, big: boolean): void {
  const [cx, cy] = enemyCenter(e);
  const size = big ? 90 : 52;
  vfx({ kind: "book", book: "shards", x: cx, y: cy, ramp: RAMPS.gold, size, life: 0.4, layer: "front" });
  vfx({ kind: "ring", x: cx, y: cy, ramp: RAMPS.gold, radius: big ? 80 : 40, life: 0.32, bend: big ? 1 : 0.6 });
  cue(cx, enemyBox(e)[1] - WORD_LIFT, "broken");
  sfx.shatter(big ? 0.8 : 1.1);
  hitStop(BREAK_STOP);
  game.slow = Math.max(game.slow, BREAK_SLOW);
}

function breakOpen(e: Enemy): void {
  const big = e.rank !== "minion";
  const seconds = big ? BROKEN.bigSeconds : BROKEN.seconds;
  Object.assign(e.duel, { broken: seconds, steel: 0, pressure: 0, tell: null, breakLeft: 0 });
  Object.assign(e, { state: kindOf(e.type).rest, st: 0, vx: 0, stagger: 0, stun: Math.max(e.stun, seconds) });
  shatterGuard(e, big);
  giveEnergy(ENERGY.onBreak);
  if (big) {
    bossBroken(e, seconds);
    feat({ kind: "broke", rank: e.rank });
  }
}

/** take from a foe's break bar; true when that broke it. `stagger` also cuts what the foe was doing */
export function breakFoe(e: Enemy, amount: number, stagger = 0): boolean {
  if (e.hp <= 0 || amount <= 0 || isBroken(e)) {
    return false;
  }
  const max = breakBar(roleOf(e), ownBreakBar(e));
  if (max <= 0) {
    if (stagger > 0) {
      e.stagger = Math.max(e.stagger, stagger);
    }
    return false;
  }
  const duel = e.duel;
  if (duel.breakMax !== max) {
    Object.assign(duel, { breakMax: max, breakLeft: max });
  }
  duel.breakLeft -= bossOpen(e) ? amount * BREAK_BAR.openShare : amount;
  duel.mending = 0;
  if (duel.breakLeft <= 0) {
    breakOpen(e);
    return true;
  }
  if (stagger > 0 && e.rank === "minion") {
    Object.assign(e, { state: kindOf(e.type).rest, st: 0, stagger: Math.max(e.stagger, stagger) });
    Object.assign(duel, { tell: null, steel: 0 });
    e.vx = Math.sign(e.x - hero.x) * Math.abs(e.vx);
  }
  return false;
}

export function spendBroken(e: Enemy): void {
  if (isBroken(e)) {
    Object.assign(e.duel, { broken: 0, breakLeft: e.duel.breakMax, mending: 0 });
    e.stun = 0;
  }
}

export function mendFoe(e: Enemy, dt: number): void {
  const duel = e.duel;
  if (duel.broken > 0) {
    duel.broken -= dt;
    if (duel.broken <= 0) {
      Object.assign(duel, { broken: 0, breakLeft: duel.breakMax, mending: 0 });
    }
    return;
  }
  if (duel.breakLeft >= duel.breakMax) {
    return;
  }
  duel.mending += dt;
  if (duel.mending > BREAK_BAR.mendAfter) {
    duel.breakLeft = Math.min(duel.breakMax, duel.breakLeft + BREAK_BAR.mendPerSecond * dt);
  }
}
