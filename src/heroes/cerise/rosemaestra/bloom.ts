import { addObject, ascended, formRamp, giveEnergy, strikeAround, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { gainTempo } from "../shared/tempo";
import { plant, plantAround, takeOldest, takeRoses } from "./roses";

export const BLOOM_BEAT = 0.12;

const RADIUS = { least: 18, perRose: 7, wide: 1.4 } as const;
const POWER_PER_ROSE = 0.9;
const SPREAD = 60;
const ENCORE_ENERGY = 3;

export interface BloomLook {
  power: number;
  every: number;
  cap: number;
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
  vfx({ kind: "book", book: "petals", x, y, ramp, size: radius * 2.4, life: 0.3 });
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
  if (ascended("ce_garden")) {
    plant(e);
  }
}

export function startBloom(look: BloomLook): void {
  const queue = takeRoses();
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
