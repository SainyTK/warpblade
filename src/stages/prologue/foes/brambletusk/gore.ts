import { GROUND } from "../../../../constants/stage";
import { stageLeft, stageRight } from "../../../../game/adventure";
import { eachStanding, heroSlot } from "../../../../game/coopHooks";
import { DAY_SPARKS } from "../../../../game/enemies/day/colors";
import { besiegingFoe } from "../../../../game/foeTarget";
import { hurtHero } from "../../../../game/hurtHero";
import { fxRng, game, hero, particles, rng } from "../../../../game/state";
import { boxHit, dust, heroBox, shake } from "../../../../game/world";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import type { Box } from "../../../../types/world";
import { approach } from "../../../../utils/math";
import { TUSK, TUSK_HITS, TUSK_LOOK, TUSK_MOVE, TUSK_REST } from "./constants";
import { tuskMemory } from "./memory";
import { goreWindTime, restCooldown } from "./timing";
import { trampleCrossed } from "./trample";

export const pawBeat = (i: number, wind: number): number => wind * (0.1 + i * 0.22);

export function startGore(e: Enemy, chain: number): void {
  const memory = tuskMemory(e);
  memory.chain = chain;
  memory.edge = false;
  Object.assign(e, { state: "wind", st: 0, n: TUSK_MOVE.gore, vx: 0 });
}

function chips(e: Enemy, count: number, spread: number): void {
  for (let i = 0; i < count; i++)
    particles.spawn(
      PK.SHARD,
      e.x + e.face * fxRng.range(8, 18),
      GROUND - fxRng.range(2, 10),
      -e.face * fxRng.range(20, spread),
      -fxRng.range(40, 130),
      fxRng.range(0.4, 0.7),
      { col: fxRng.pick(DAY_SPARKS.bark), size: fxRng.range(1.2, 2.4) },
    );
}

export function windGore(e: Enemy, dt: number): void {
  e.vx = approach(e.vx, 0, 400 * dt);
  const memory = tuskMemory(e);
  const wind = goreWindTime(memory.chain);
  if (memory.chain === 0)
    for (let i = 0; i < TUSK.paws; i++) {
      const beat = pawBeat(i, wind);
      if (e.st >= beat && e.st - dt < beat) dust(e.x - e.face * 16, GROUND, 3, -e.face);
    }
  if (e.pinned > 0) e.st = Math.min(e.st, wind * 0.9);
  if (e.st < wind) return;
  memory.struck.clear();
  memory.cleared.clear();
  memory.trampled.clear();
  memory.aimed = (hero.x - e.x) * e.face > 0;
  Object.assign(e, { state: "lunge", st: 0, ax: e.x, vx: e.face * TUSK.speed });
  sfx.lunge();
  dust(e.x - e.face * 10, GROUND, 6, -e.face);
}

type Gore = "none" | "hero" | "crystal";

function goreBox(e: Enemy): Box {
  const tip = e.x + e.face * TUSK.goreReach;
  return [Math.min(e.x, tip), GROUND - TUSK.goreHeight, Math.max(e.x, tip), GROUND];
}

const tipPassed = (e: Enemy): boolean => (e.x + e.face * TUSK.goreReach - hero.x) * e.face > 0;

function goreTargets(e: Enemy): Gore {
  const { struck, cleared } = tuskMemory(e);
  let landed: Gore = "none";
  eachStanding(() => {
    if (landed !== "none" || struck.has(heroSlot()) || cleared.has(heroSlot())) return;
    if (!boxHit(goreBox(e), heroBox())) {
      if (tipPassed(e)) cleared.add(heroSlot());
      return;
    }
    struck.add(heroSlot());
    const before = hero.hp;
    const crystal = besiegingFoe() === e;
    hurtHero(TUSK_HITS.gore * e.power, e.x - e.face * 20);
    if (crystal) landed = "crystal";
    else if (hero.hp < before) landed = "hero";
  });
  return landed;
}

function blown(e: Enemy): void {
  Object.assign(e, { state: "recover", st: 0, n: TUSK_REST.blown, vx: e.vx * 0.3 });
  shake(0.25, 3);
}

function endCharge(e: Enemy, crashed: boolean): void {
  const memory = tuskMemory(e);
  if (crashed) {
    memory.edge = true;
    memory.tangledAt = game.t;
    Object.assign(e, { state: "recover", st: 0, n: TUSK_REST.tangle, vx: -e.face * 30 });
    shake(0.3, 3);
    sfx.block();
    chips(e, TUSK_LOOK.edgeChips, 90);
    return;
  }
  Object.assign(e, { state: "recover", st: 0, n: TUSK_REST.skid });
  memory.snaredAt = null;
  chips(e, TUSK_LOOK.skidChips, 60);
}

export const atFieldEdge = (e: Enemy): boolean =>
  (e.face < 0 && e.x <= stageLeft() + TUSK.edge) || (e.face > 0 && e.x >= stageRight() - TUSK.edge);

const overshot = (e: Enemy): boolean => tuskMemory(e).aimed && (e.x - hero.x) * e.face > TUSK.overshoot;

export function chargeGore(e: Enemy, ts: number): void {
  if (e.pinned > 0) {
    endCharge(e, false);
    return;
  }
  e.vx = e.face * TUSK.speed;
  if (fxRng.chance(0.35 * ts))
    particles.spawn(PK.SHARD, e.x - e.face * 14, GROUND - 1, -e.face * fxRng.range(20, 60), -fxRng.range(20, 60), 0.4, {
      col: fxRng.pick(DAY_SPARKS.bark),
      size: fxRng.range(1, 1.8),
    });
  if (fxRng.chance(0.25 * ts)) dust(e.x - e.face * 16, GROUND, 1, -e.face);
  trampleCrossed(e);
  const gore = goreTargets(e);
  if (gore === "hero") {
    blown(e);
    return;
  }
  if (gore === "crystal") {
    endCharge(e, true);
    return;
  }
  if (atFieldEdge(e)) endCharge(e, true);
  else if (Math.abs(e.x - e.ax) >= TUSK.reach || overshot(e)) endCharge(e, false);
}

function wrenchFree(e: Enemy): void {
  Object.assign(e, { state: "recover", st: 0, n: TUSK_REST.wrench });
  for (let i = 0; i < TUSK_LOOK.wrenchLeaves; i++) {
    const a = (i / TUSK_LOOK.wrenchLeaves) * Math.PI * 2;
    particles.spawn(
      PK.SHARD,
      e.x + Math.cos(a) * 8,
      GROUND - 16 + Math.sin(a) * 6,
      Math.cos(a) * 70,
      Math.sin(a) * 50 - 40,
      0.6,
      {
        col: fxRng.pick(DAY_SPARKS.leaf),
        size: fxRng.range(1.2, 2),
      },
    );
  }
  sfx.swing(0.5);
}

function walkOn(e: Enemy): void {
  Object.assign(e, { state: "walk", st: 0, n: 0, cd: restCooldown(rng.next()) });
  tuskMemory(e).hooked = false;
}

export const tangleTime = (e: Enemy): number => (tuskMemory(e).edge ? TUSK.edgeTangle : TUSK.tangle);

export const tangleLeft = (e: Enemy): number => Math.max(e.stun, tuskMemory(e).tangledAt + tangleTime(e) - game.t);

function snare(e: Enemy): void {
  tuskMemory(e).tangledAt = game.t;
  Object.assign(e, { state: "recover", st: 0, n: TUSK_REST.tangle });
}

export function wakeTusk(e: Enemy): boolean {
  if (e.state !== "recover" || (e.n !== TUSK_REST.skid && e.n !== TUSK_REST.tangle)) return false;
  if (e.n === TUSK_REST.skid) snare(e);
  e.st = Math.max(e.st, TUSK_LOOK.snare);
  return true;
}

export function restGore(e: Enemy, dt: number): void {
  e.vx = approach(e.vx, 0, (e.n === TUSK_REST.skid ? 900 : 300) * dt);
  if (e.n === TUSK_REST.blown && e.st >= TUSK.blown) walkOn(e);
  else if (e.n === TUSK_REST.skid && e.st >= TUSK.skid) {
    const memory = tuskMemory(e);
    if (e.phase > 1 && memory.chain === 0) {
      e.face = -e.face;
      startGore(e, 1);
      return;
    }
    snare(e);
  } else if (e.n === TUSK_REST.tangle && tangleLeft(e) <= 0) wrenchFree(e);
  else if (e.n === TUSK_REST.wrench && e.st >= TUSK.wrench) walkOn(e);
}
