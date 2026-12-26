import { addObject, ascended, formRamp, giveEnergy, strikeAround, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { gainTempo } from "../shared/tempo";
import { MOST_ON_ONE, plant, plantAround, rosesOn, takeFrom, takeOldest, takeRoses, wearers } from "./roses";

export const BLOOM_BEAT = 0.12;

const RADIUS = { least: 18, perRose: 7, wide: 1.4 } as const;
const POWER_PER_ROSE = 0.9;
const SPREAD = 60;
const ENCORE_ENERGY = 3;
const SECOND = { after: 0.2, share: 0.5 } as const;
const RIPE_POWER = 1.5;

export interface BloomLook {
  power: number;
  every: number;
  cap: number;
  quiet?: boolean;
}

const PETALS = { full: 2.4, quiet: 1.35, life: 0.3, quietLife: 0.18 } as const;

function drawBloom(x: number, y: number, radius: number, quiet: boolean): void {
  const size = radius * (quiet ? PETALS.quiet : PETALS.full);
  const life = quiet ? PETALS.quietLife : PETALS.life;
  vfx({ kind: "book", book: "petals", x, y, ramp: formRamp(), size, life });
}

function bloomAgain(x: number, y: number, radius: number, power: number): void {
  let left: number = SECOND.after;
  addObject({
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      strikeAround(x, y, radius, { power: power * SECOND.share, breaks: 1 }, { kind: "core", move: "bloom" });
      drawBloom(x, y, radius, true);
      return false;
    },
  });
}

export function bloomOne(e: Enemy, count: number, look: BloomLook, i: number): void {
  if (e.hp <= 0) {
    return;
  }
  const [x, y] = enemyCenter(e);
  const radius = (RADIUS.least + RADIUS.perRose * count) * (tech("ce_m_bloom") > 0 ? RADIUS.wide : 1);
  const hits = strikeAround(
    x,
    y,
    radius,
    { power: POWER_PER_ROSE * count, breaks: count, push: 50, weight: count >= 3 ? "heavy" : "light" },
    { kind: "core", move: "bloom", power: look.power },
  );
  const ramp = formRamp();
  drawBloom(x, y, radius, look.quiet ?? false);
  vfx({ kind: "ring", x, y, ramp, radius, life: 0.22, bend: 0.3 });
  sfx.chime(i % 9);
  if (tech("ce_m_encore") > 0) {
    giveEnergy(ENCORE_ENERGY);
  }
  for (const hit of hits) {
    if (hit.broke && tech("ce_m_bloom") > 1) {
      plantAround(hit.foe.x, SPREAD);
    }
    if (hit.killed && tech("ce_m_encore") > 1) {
      gainTempo(look.cap);
    }
  }
  if (count >= MOST_ON_ONE && tech("ce_m_full") > 1) {
    bloomAgain(x, y, radius, POWER_PER_ROSE * count * look.power);
  }
  if (ascended("ce_garden")) {
    plant(e);
  }
}

export function bloomRipe(look: BloomLook): void {
  if (!ascended("ce_ripe")) {
    return;
  }
  wearers()
    .filter((e) => rosesOn(e) >= MOST_ON_ONE)
    .forEach((e, i) => {
      bloomOne(e, takeFrom(e), { ...look, power: look.power * RIPE_POWER }, i);
    });
}

export function bloomFrom(e: Enemy, look: BloomLook): void {
  const count = takeFrom(e);
  if (count > 0) {
    bloomOne(e, count, look, 0);
  }
}

export function startBloom(look: BloomLook, queue: readonly [Enemy, number][] = takeRoses()): void {
  if (queue.length === 0) {
    return;
  }
  let wait = 0;
  let i = 0;
  addObject({
    tag: "bloom",
    step(dt) {
      wait -= dt;
      while (wait <= 0 && i < queue.length) {
        const [e, count] = queue[i];
        bloomOne(e, count, look, i);
        i++;
        wait += look.every;
      }
      return i < queue.length;
    },
  });
}

export function bloomOldest(look: BloomLook): void {
  const oldest = takeOldest();
  if (oldest) {
    bloomOne(oldest[0], oldest[1], look, 0);
  }
}
