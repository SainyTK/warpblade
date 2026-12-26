import { ascended, breakFoe, form, isBroken, own, tech } from "../../../combat";
import { dealDamage } from "../../../game/damage";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import { game, progress } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";
import { RAMPS, vfx } from "../../../vfx";

const SECONDS = 3;
const LONG_SECONDS = 6;
const EVERY = 0.5;
const SHARE = 0.32;
const SPREAD_REACH = 56;
const MOST_STACKS = 3;
const STACK_GAP = 7;
const ROT = 0.2;
const BROKEN_STING = 3;
const ABOVE = 16;
const ITEM_SHEET = "vesper/base";

interface Venom {
  left: number;
  next: number;
  stacks: number;
}

export interface PoisonState {
  poisoned: Map<Enemy, Venom>;
}

export const freshPoison = (): PoisonState => ({ poisoned: new Map() });

export const poisoned = (foe: Enemy): boolean => own<PoisonState>().poisoned.has(foe);

export function poison(foe: Enemy): void {
  if (foe.hp <= 0) {
    return;
  }
  const all = own<PoisonState>().poisoned;
  const seconds = tech("ve_ns_dagger") > 0 ? LONG_SECONDS : SECONDS;
  const venom = all.get(foe);
  if (venom) {
    venom.left = Math.max(venom.left, seconds);
    venom.stacks = Math.min(ascended("ve_slow_death") ? MOST_STACKS : 1, venom.stacks + 1);
    return;
  }
  all.set(foe, { left: seconds, next: EVERY, stacks: 1 });
}

function spread(from: Enemy): void {
  const [x, y] = enemyCenter(from);
  vfx({ kind: "ring", x, y, ramp: RAMPS.jade, radius: SPREAD_REACH, life: 0.26, bend: 0.3 });
  for (const foe of game.enemies) {
    if (foe !== from && foe.hp > 0 && Math.hypot(foe.x - from.x, foe.y - from.y) < SPREAD_REACH) {
      poison(foe);
    }
  }
}

const stingPower = (venom: Venom): number => SHARE * venom.stacks * (tech("ve_ns_venom") > 0 ? 2 : 1);

export function drainPoison(foe: Enemy): number {
  const all = own<PoisonState>().poisoned;
  const venom = all.get(foe);
  all.delete(foe);
  return venom ? stingPower(venom) * (venom.left / EVERY) : 0;
}

function sting(foe: Enemy, venom: Venom): void {
  const rots = tech("ve_ns_rot");
  const share = stingPower(venom) * (rots > 1 && isBroken(foe) ? BROKEN_STING : 1);
  dealDamage(foe, progress.stats.ad * form().stats.attack * share, { dot: true, source: "abilities" });
  if (foe.hp <= 0 && tech("ve_ns_venom") > 1) {
    spread(foe);
  }
  if (rots > 0) {
    breakFoe(foe, ROT);
  }
}

export function tickPoison(dt: number): void {
  const all = own<PoisonState>().poisoned;
  for (const [foe, venom] of all) {
    venom.left -= ascended("ve_slow_death") ? 0 : dt;
    venom.next -= dt;
    if (venom.next <= 0 && foe.hp > 0) {
      venom.next = EVERY;
      sting(foe, venom);
    }
    if (foe.hp <= 0 || venom.left <= 0) {
      all.delete(foe);
    }
  }
}

export function poisonViews(): SpriteView[] {
  return [...own<PoisonState>().poisoned].flatMap(([foe, { stacks }]) =>
    Array.from({ length: stacks }, (_, i) => ({
      sheet: ITEM_SHEET,
      frame: "poison",
      x: enemyCenter(foe)[0] + (i - (stacks - 1) / 2) * STACK_GAP,
      y: enemyBox(foe)[1] - ABOVE,
      face: 1,
      layer: "front" as const,
    })),
  );
}
