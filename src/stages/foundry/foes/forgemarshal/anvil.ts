import { HERO_MOVE } from "../../../../constants/combat";
import { GROUND } from "../../../../constants/stage";
import { eachStanding, heroSlot } from "../../../../game/coopHooks";
import { foeSees } from "../../../../game/enemies/awareness";
import { besiegingFoe } from "../../../../game/foeTarget";
import { heroEvading } from "../../../../game/hero/evading";
import { hurtHero } from "../../../../game/hurtHero";
import { fxRng, game, hero, particles, rng } from "../../../../game/state";
import { boxHit, dust, heroBox, shake } from "../../../../game/world";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import type { Box } from "../../../../types/world";
import { approach } from "../../../../utils/math";
import { FORGE, FORGE_SPARKS } from "../../colors";
import { createForgeCrack } from "../forgeguard/crack";
import { MARSHAL, MARSHAL_CRACK, MARSHAL_HITS, MARSHAL_LOOK, MARSHAL_MOVE, MARSHAL_REST } from "./constants";
import { marshalMemory } from "./memory";
import { createPoolGlow } from "./pool";
import { anvilWindTime, crackSegments, frenzied, restCooldown, stuckTime } from "./timing";

export const ventAt = (e: Enemy): [number, number] => [e.x + e.face * 2, e.y - 27];

export const maulHeadX = (e: Enemy): number => e.x + e.face * MARSHAL_LOOK.maulReach;

export const stuck = (e: Enemy): boolean => e.state === "recover" && e.n === MARSHAL_REST.stuck;

export function sootPuff(e: Enemy): void {
  const [x, y] = ventAt(e);
  particles.spawn(PK.SMOKE, x, y, -e.face * fxRng.range(4, 12), -fxRng.range(10, 22), 0.7, {
    col: fxRng.pick(FORGE_SPARKS.soot),
    size: fxRng.range(1.5, 2.5),
  });
}

export function startAnvil(e: Enemy, chain: number): void {
  const memory = marshalMemory(e);
  memory.chain = chain;
  memory.wind = anvilWindTime(e, chain);
  memory.bashed = false;
  memory.landed = "none";
  memory.answered = false;
  memory.struck.clear();
  Object.assign(e, { state: "wind", st: 0, n: MARSHAL_MOVE.anvil });
  const segments = crackSegments(e, chain);
  for (const dir of [-1, 1])
    game.fx.push(
      createForgeCrack(e, {
        x: e.x,
        dir,
        mark: memory.wind,
        damage: MARSHAL_HITS.crack * e.power,
        from: dir === e.face ? MARSHAL_CRACK.front : MARSHAL_CRACK.back,
        segments,
        followsStrike: true,
        glaring: true,
      }),
    );
  sfx.swingHeavy(0.4);
}

function impact(e: Enemy): void {
  const x = maulHeadX(e);
  shake(0.3, 3.5);
  dust(x, GROUND, 8);
  for (let i = 0; i < MARSHAL_LOOK.impactSparks; i++)
    particles.spawn(PK.SPARK, x, GROUND - 2, fxRng.range(-120, 120), -fxRng.range(60, 190), fxRng.range(0.2, 0.5), {
      sparks: FORGE_SPARKS.molten,
    });
  for (let i = 0; i < MARSHAL_LOOK.impactShards; i++)
    particles.spawn(PK.SHARD, x, GROUND - 1, fxRng.range(-70, 70), -fxRng.range(60, 150), fxRng.range(0.4, 0.7), {
      col: fxRng.pick(FORGE.iron),
      size: fxRng.range(1.2, 2.2),
    });
  sfx.boom();
}

export function windAnvil(e: Enemy, dt: number): void {
  e.vx = approach(e.vx, 0, 400 * dt);
  const memory = marshalMemory(e);
  watchAnswer(e);
  if (memory.chain === 0)
    for (const share of MARSHAL_LOOK.sootAt) {
      const beat = memory.wind * share;
      if (e.st >= beat && e.st - dt < beat) sootPuff(e);
    }
  if (e.st < memory.wind) return;
  Object.assign(e, { state: "swipe", st: 0 });
  impact(e);
}

function reachBox(e: Enemy, far: number): Box {
  const near = e.x + e.face * MARSHAL.strikeNear;
  const end = e.x + e.face * far;
  return [Math.min(near, end), GROUND - MARSHAL.strikeHeight, Math.max(near, end), GROUND];
}

const strikeBox = (e: Enemy): Box => reachBox(e, MARSHAL.strikeFar);

const threatBox = (e: Enemy): Box => reachBox(e, MARSHAL.strikeFar + MARSHAL.threatWiden);

function answerBox(e: Enemy): Box {
  const [left, top, right, bottom] = threatBox(e);
  return [
    left - MARSHAL.answerReach,
    top - HERO_MOVE.jumpRise - HERO_MOVE.doubleJumpRise,
    right + MARSHAL.answerReach,
    bottom,
  ];
}

const answers = (e: Enemy): boolean =>
  boxHit(threatBox(e), heroBox()) || (heroEvading() && boxHit(answerBox(e), heroBox()));

function watchAnswer(e: Enemy): void {
  const memory = marshalMemory(e);
  if (memory.answered) return;
  eachStanding(() => {
    if (answers(e)) memory.answered = true;
  });
}

function strikeTargets(e: Enemy): void {
  const memory = marshalMemory(e);
  eachStanding(() => {
    if (memory.struck.has(heroSlot()) || !boxHit(strikeBox(e), heroBox())) return;
    memory.struck.add(heroSlot());
    const before = hero.hp;
    const crystal = besiegingFoe() === e;
    hurtHero(MARSHAL_HITS.anvil * e.power, e.x);
    if (crystal) memory.landed = "crystal";
    else if (hero.hp < before && memory.landed === "none") memory.landed = "hero";
  });
}

function stick(e: Enemy, seconds: number): void {
  const memory = marshalMemory(e);
  memory.stuckAt = game.t;
  memory.stuckFor = seconds;
  Object.assign(e, { state: "recover", st: 0, n: MARSHAL_REST.stuck });
  game.fx.push(createPoolGlow(e, (o) => stuck(o) || (o.state === "recover" && o.n === MARSHAL_REST.wrench)));
  dust(maulHeadX(e), GROUND, 4);
}

function settleStrike(e: Enemy): void {
  const memory = marshalMemory(e);
  if (memory.landed === "hero") {
    Object.assign(e, { state: "recover", st: 0, n: MARSHAL_REST.lift });
    return;
  }
  if (memory.landed === "crystal") {
    stick(e, stuckTime(e, true));
    return;
  }
  if (!memory.answered) {
    Object.assign(e, { state: "recover", st: 0, n: MARSHAL_REST.lift });
    return;
  }
  if (e.phase > 1 && memory.chain === 0) {
    Object.assign(e, { state: "recover", st: 0, n: MARSHAL_REST.relift });
    sfx.swing(0.4);
    return;
  }
  stick(e, stuckTime(e, false));
}

export function strikeAnvil(e: Enemy): void {
  if (e.st < MARSHAL.strike) watchAnswer(e);
  if (e.st <= MARSHAL.strikeLive) strikeTargets(e);
  if (e.st >= MARSHAL.strike) settleStrike(e);
}

export const stuckLeft = (e: Enemy): number => {
  const memory = marshalMemory(e);
  return Math.max(e.stun, memory.stuckAt + memory.stuckFor - game.t);
};

function wrenchFree(e: Enemy): void {
  Object.assign(e, { state: "recover", st: 0, n: MARSHAL_REST.wrench });
  const x = maulHeadX(e);
  for (let i = 0; i < MARSHAL_LOOK.wrenchShards; i++)
    particles.spawn(
      PK.SHARD,
      x,
      GROUND - 2,
      -e.face * fxRng.range(10, 70),
      -fxRng.range(70, 150),
      fxRng.range(0.4, 0.7),
      {
        col: fxRng.pick(FORGE.iron),
        size: fxRng.range(1.2, 2.2),
      },
    );
  for (let i = 0; i < MARSHAL_LOOK.wrenchSparks; i++)
    particles.spawn(PK.SPARK, x, GROUND - 3, fxRng.range(-60, 60), -fxRng.range(80, 170), fxRng.range(0.2, 0.45), {
      sparks: FORGE_SPARKS.molten,
    });
  dust(x, GROUND, 4);
  sfx.swing(0.5);
}

export function walkOn(e: Enemy): void {
  Object.assign(e, { state: "walk", st: 0, n: 0, cd: restCooldown(rng.next()) });
}

function drip(e: Enemy): void {
  particles.spawn(
    PK.SPARK,
    maulHeadX(e) + fxRng.range(-3, 3),
    GROUND - 5,
    fxRng.range(-6, 6),
    fxRng.range(0, 10),
    0.4,
    {
      sparks: FORGE_SPARKS.molten,
    },
  );
}

function heave(e: Enemy, dt: number): void {
  const at = e.st % MARSHAL_LOOK.heave;
  if (at < dt) sootPuff(e);
  const every = frenzied(e) ? MARSHAL_LOOK.frenzyDrip : MARSHAL_LOOK.drip;
  if (e.st % every < dt) drip(e);
}

function relift(e: Enemy): void {
  if (foeSees(e)) e.face = Math.sign(hero.x - e.x) || e.face;
  startAnvil(e, 1);
}

export function wakeMarshal(e: Enemy): boolean {
  return stuck(e);
}

export function restAnvil(e: Enemy, dt: number): void {
  e.vx = approach(e.vx, 0, 400 * dt);
  if (e.n === MARSHAL_REST.lift && e.st >= MARSHAL.lift) walkOn(e);
  else if (e.n === MARSHAL_REST.relift && e.st >= MARSHAL.relift) relift(e);
  else if (stuck(e)) {
    heave(e, dt);
    if (stuckLeft(e) <= 0) wrenchFree(e);
  } else if (e.n === MARSHAL_REST.wrench && e.st >= MARSHAL.wrench) walkOn(e);
}
