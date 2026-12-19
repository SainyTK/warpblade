import { CALLOUT } from "../../../../constants/callout";
import { NUMBER_INK } from "../../../../constants/effectColors";
import { feat } from "../../../../game/feat";
import { fxRng, game, hero, lights, particles, rng } from "../../../../game/state";
import { shake } from "../../../../game/world";
import { sfx } from "../../../../services/audio";
import type { CalloutWord } from "../../../../types/callout";
import type { Color } from "../../../../types/color";
import type { Effect } from "../../../../types/effect";
import type { Enemy, EnemyState } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import { FORGE, FORGE_SPARKS } from "../../colors";
import { SMITH_SPENT, SPENT_LOOK } from "./constants";
import { smithMemory } from "./memory";
import { SPENT_POSE, spentShares } from "./spentPose";

export const spent = (e: Enemy): boolean => e.state === "drift" && e.hp > 0;

export const steadySmith = (e: Enemy): boolean => !spent(e);

export function smithTakes(e: Enemy, dmg: number, loud: boolean): number {
  if (!loud || !spent(e)) return dmg;
  smithMemory(e).hits++;
  return dmg * SMITH_SPENT.taken;
}

export function smithCallout(e: Enemy): CalloutWord | null {
  if (!spent(e)) return null;
  if (e.stun > 0) return { word: "STAGGERED", ink: NUMBER_INK.break, age: CALLOUT.pop, left: e.stun };
  const left = smithMemory(e).spentFor - e.st;
  return { word: "SPENT", ink: FORGE.steel[4], age: e.st, left };
}

export function spentTint(e: Enemy): { color: Color; amount: number } | null {
  if (!spent(e)) return null;
  const { slump, rise } = spentShares(e);
  if (rise < SPENT_LOOK.standAt)
    return { color: FORGE.iron[2], amount: SPENT_LOOK.cool * slump * (1 - rise / SPENT_LOOK.standAt) };
  const warm = (rise - SPENT_LOOK.standAt) / (1 - SPENT_LOOK.standAt);
  return { color: FORGE.molten[3], amount: SPENT_LOOK.reheat * Math.sin(Math.PI * warm) };
}

export const spentArt = (e: Enemy): EnemyState =>
  spent(e) && spentShares(e).rise < SPENT_LOOK.standAt ? "swipe" : e.state === "drift" ? "walk" : e.state;

export const spentGlow = (e: Enemy): boolean =>
  spent(e) && (e.stun > 0 || e.st < smithMemory(e).spentFor - SMITH_SPENT.heave);

function at(e: Enemy, local: readonly [number, number]): [number, number] {
  return [e.x + e.face * local[0], e.y + local[1]];
}

function steamPuff(x: number, y: number): void {
  particles.spawn(
    PK.VAPOUR,
    x + fxRng.range(-1, 1),
    y,
    fxRng.range(-6, 6),
    -fxRng.range(SPENT_LOOK.puffRise[0], SPENT_LOOK.puffRise[1]),
    fxRng.range(SPENT_LOOK.puffLife[0], SPENT_LOOK.puffLife[1]),
    { col: FORGE_SPARKS.steel[1], size: fxRng.range(SPENT_LOOK.puffSize[0], SPENT_LOOK.puffSize[1]) },
  );
}

const vents = (e: Enemy): [number, number][] => [
  at(e, SPENT_POSE.mouthAt),
  at(e, SPENT_POSE.nearPauldron),
  at(e, SPENT_POSE.farPauldron),
];

function hitSteam(e: Enemy): void {
  const [x, y] = at(e, SPENT_POSE.chest);
  const side = Math.sign(hero.x - e.x) || e.face;
  for (let i = 0; i < SPENT_LOOK.hitSparks; i++)
    particles.spawn(
      PK.SPARK,
      x + side * 8,
      y + fxRng.range(-6, 6),
      side * fxRng.range(30, 90),
      -fxRng.range(30, 90),
      fxRng.range(0.2, 0.35),
      { sparks: FORGE_SPARKS.steel },
    );
}

function createSpentSteam(e: Enemy): Effect {
  return {
    update(dt) {
      if (!spent(e)) return false;
      const memory = smithMemory(e);
      for (; memory.hits > 0; memory.hits--) hitSteam(e);
      memory.puffIn -= dt;
      if (memory.puffIn <= 0) {
        memory.puffIn += SPENT_LOOK.puffEvery;
        const [x, y] = at(e, fxRng.chance(0.5) ? SPENT_POSE.nearPauldron : SPENT_POSE.farPauldron);
        steamPuff(x, y);
      }
      return true;
    },
    draw() {},
  };
}

export function startSpent(e: Enemy): void {
  const memory = smithMemory(e);
  Object.assign(e, { state: "drift", st: 0, vx: 0 });
  Object.assign(memory, {
    spentFor: e.phase >= 2 ? SMITH_SPENT.crackedDuration : SMITH_SPENT.duration,
    hits: 0,
    puffIn: SPENT_LOOK.puffEvery,
    heaved: false,
  });
  const spots = vents(e);
  for (let i = 0; i < SPENT_LOOK.slumpPuffs; i++) {
    const [x, y] = spots[i % spots.length];
    steamPuff(x, y);
  }
  sfx.noise(SPENT_LOOK.hiss[0], SPENT_LOOK.hiss[1], SPENT_LOOK.hiss[2], SPENT_LOOK.hiss[3], "highpass");
  shake(SPENT_LOOK.shake[0], SPENT_LOOK.shake[1]);
  game.fx.push(createSpentSteam(e));
  feat({ kind: "smithSpent" });
}

function heave(e: Enemy): void {
  const [x, y] = at(e, SPENT_POSE.chest);
  for (let i = 0; i < SPENT_LOOK.heaveSparks; i++)
    particles.spawn(
      PK.SPARK,
      x + fxRng.range(-6, 6),
      y,
      e.face * fxRng.range(-40, 80),
      -fxRng.range(60, 140),
      fxRng.range(0.3, 0.5),
      { sparks: FORGE_SPARKS.molten },
    );
  lights.add(x, y, 30, FORGE.molten[3], 0.5, 0.3);
}

export function updateSpent(e: Enemy): void {
  const memory = smithMemory(e);
  e.vx = 0;
  if (!memory.heaved && e.st >= memory.spentFor - SMITH_SPENT.heave) {
    memory.heaved = true;
    heave(e);
  }
  if (e.st >= memory.spentFor) Object.assign(e, { state: "walk", st: 0, cd: rng.range(0.2, 0.6) });
}
