import { FLYER_REACH } from "../../constants/campaign";
import { CRYSTAL, CRYSTAL_WARD } from "../../constants/defense";
import { PAL, SPARKS } from "../../constants/palette";
import { GROUND } from "../../constants/stage";
import { sfx } from "../../services/audio";
import type { Enemy } from "../../types/enemy";
import { PK } from "../../types/particle";
import { showBanner } from "../banners";
import { actAtDecoy, decoyFor } from "../decoys";
import { createFloorRing } from "../effects/floorRing";
import { createImpact } from "../effects/impact";
import { kindOf } from "../enemies/kinds";
import { besiegingFoe, setBesiegingFoe } from "../foeTarget";
import { fxRng, game, hero, lights, particles } from "../state";
import { shake } from "../world";
import { type Defense, defense } from "./defense";
import { huntsHero } from "./hunt";

const CENTER_Y = GROUND - CRYSTAL.floatY - CRYSTAL.height / 2;
const CRACK_PITCH = 1.7;
const MEND_MOTES = 14;
const besiegers = new WeakSet<Enemy>();
let realHero: Pick<typeof hero, "x" | "state"> = hero;

function actAtCrystal(run: Defense, e: Enemy, act: () => void): void {
  const saved = { ...hero };
  realHero = saved;
  Object.assign(hero, {
    x: run.crystal.x,
    y: GROUND,
    vx: 0,
    vy: 0,
    ground: true,
    inv: 0,
    slip: 0,
    run: null,
    state: "idle",
  });
  setBesiegingFoe(e);
  try {
    act();
  } finally {
    setBesiegingFoe(null);
    Object.assign(hero, saved);
    realHero = hero;
  }
}

export function actOnFoe(e: Enemy, act: () => void): void {
  const run = defense;
  const decoy = decoyFor(e);
  if (decoy) {
    besiegers.delete(e);
    actAtDecoy(decoy, act);
    return;
  }
  if (!run || run.end || huntsHero(e)) {
    besiegers.delete(e);
    act();
    return;
  }
  besiegers.add(e);
  actAtCrystal(run, e, act);
}

export function actOnShot(by: Enemy | null, act: () => boolean): boolean {
  const run = defense;
  if (!run || run.end || !by || !besiegers.has(by) || Math.abs(hero.x - run.crystal.x) <= CRYSTAL.shotReach)
    return act();
  let lives = false;
  actAtCrystal(run, by, () => {
    lives = act();
  });
  return lives;
}

function shatter(): void {
  const run = defense;
  if (!run) return;
  run.end = "shattered";
  run.endIn = CRYSTAL.shatterSeconds;
  game.fx.push(createFloorRing(run.crystal.x, GROUND, 70, PAL.crystal, 0.9));
  lights.add(run.crystal.x, CENTER_Y, 120, PAL.crystal[4], 1, 1.2);
  shake(0.6, 4);
  sfx.defeat();
  showBanner("The Warp crystal shattered", CRYSTAL.shatterSeconds, "outcome");
}

function showStrike(run: Defense, side: number): void {
  const x = run.crystal.x + side * 7;
  const y = CENTER_Y + fxRng.range(-9, 9);
  game.fx.push(createImpact(x, y, side, false, SPARKS.crystal));
  for (let i = 0; i < CRYSTAL.strikeFlecks; i++)
    particles.spawn(PK.SHARD, x, y, side * fxRng.range(20, 90), -fxRng.range(20, 110), fxRng.range(0.35, 0.7), {
      col: fxRng.pick([PAL.crystal[3], PAL.crystal[4], PAL.crystal[5]]),
      size: fxRng.range(0.9, 1.9),
    });
}

export function damageCrystal(amount: number, side: number): void {
  const run = defense;
  if (!run || run.end || amount <= 0) return;
  const crystal = run.crystal;
  if (game.t - crystal.lastHitAt >= CRYSTAL.strikeSoundGap) sfx.shatter(CRACK_PITCH);
  crystal.hp = Math.max(0, crystal.hp - amount);
  crystal.flash = CRYSTAL.flashSeconds;
  crystal.struckSide = side;
  crystal.lastHitAt = game.t;
  showStrike(run, side);
  if (crystal.hp <= 0) shatter();
}

export function mendCrystal(run: Defense, share: number): void {
  const crystal = run.crystal;
  crystal.hp = Math.min(crystal.max, crystal.hp + crystal.max * share);
  lights.add(crystal.x, CENTER_Y, 60, PAL.heal[3], 0.7, 0.6);
  for (let i = 0; i < MEND_MOTES; i++)
    particles.spawn(
      PK.STAR,
      crystal.x + fxRng.range(-12, 12),
      GROUND - fxRng.range(4, 34),
      0,
      -fxRng.range(14, 34),
      fxRng.range(0.5, 0.9),
      { col: fxRng.pick([PAL.heal[3], PAL.heal[4]]), size: 2 },
    );
}

interface Siege {
  strikeShare: number;
  strikeMost: number;
  blowsPerSecond: number;
}

function siegeNow(run: Defense): Siege {
  if (realHero.state === "dead") return CRYSTAL.heroDown;
  return Math.abs(realHero.x - run.crystal.x) > CRYSTAL.heroAway.farFrom ? CRYSTAL.heroAway : CRYSTAL.guarded;
}

export function crystalAlone(): boolean {
  const run = defense;
  return !!run && siegeNow(run) !== CRYSTAL.guarded;
}

export function strikeCrystal(amount: number): boolean {
  const foe = besiegingFoe();
  const run = defense;
  if (!foe || !run) return false;
  const crystal = run.crystal;
  const last = crystal.struckBy.get(foe) ?? Number.NEGATIVE_INFINITY;
  if (game.t - last < CRYSTAL.secondsBetweenHitsByOneFoe) return true;
  crystal.struckBy.set(foe, game.t);
  const side = Math.sign(foe.x - crystal.x) || 1;
  const siege = siegeNow(run);
  crystal.blowTimes = crystal.blowTimes.filter((at) => game.t - at < 1);
  if (crystal.blowTimes.length >= siege.blowsPerSecond) {
    crystal.glance = CRYSTAL_WARD.seconds;
    crystal.glanceSide = side;
    return true;
  }
  crystal.blowTimes.push(game.t);
  damageCrystal(Math.min(siege.strikeMost, amount * siege.strikeShare), side);
  return true;
}

const pressing = (e: Enemy, x: number): boolean =>
  e.hp > 0 && besiegers.has(e) && Math.abs(e.x - x) <= CRYSTAL.siegeReach;

function noteSiege(run: Defense, dt: number): void {
  const crystal = run.crystal;
  const begins = game.enemies.some(
    (e) => pressing(e, crystal.x) && e.duel.tell !== null && e.duel.tellFor <= dt * CRYSTAL.siege.freshSteps,
  );
  if (!begins) return;
  if (game.t - crystal.siegeAt > CRYSTAL.siege.calm) sfx.chime(CRYSTAL.siege.chime);
  crystal.siegeAt = game.t;
}

export function updateSiege(dt: number): void {
  const run = defense;
  if (!run) return;
  const crystal = run.crystal;
  crystal.flash = Math.max(0, crystal.flash - dt);
  crystal.glance = Math.max(0, crystal.glance - dt);
  if (run.end) return;
  noteSiege(run, dt);
  for (const e of game.enemies)
    if (pressing(e, crystal.x) && kindOf(e.type).flies && !e.air && e.y < FLYER_REACH.lowestY)
      e.y = Math.min(FLYER_REACH.lowestY, e.y + FLYER_REACH.sinkPerSecond * dt);
}

/** mend the crystal by a share of its HP without a show, for a hero's own healing that draws its own effect */
export function mendCrystalBy(share: number): void {
  if (!defense || defense.end) {
    return;
  }
  const { crystal } = defense;
  crystal.hp = Math.min(crystal.max, crystal.hp + crystal.max * share);
}
