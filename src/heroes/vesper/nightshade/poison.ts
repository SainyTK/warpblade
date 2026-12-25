import { form, own, tech } from "../../../combat";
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
const ABOVE = 16;
const ITEM_SHEET = "vesper/base";

interface Venom {
  left: number;
  next: number;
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
    return;
  }
  all.set(foe, { left: seconds, next: EVERY });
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

function sting(foe: Enemy): void {
  const share = SHARE * (tech("ve_ns_venom") > 0 ? 2 : 1);
  dealDamage(foe, progress.stats.ad * form().stats.attack * share, { dot: true, source: "abilities" });
  if (foe.hp <= 0 && tech("ve_ns_venom") > 1) {
    spread(foe);
  }
}

export function tickPoison(dt: number): void {
  const all = own<PoisonState>().poisoned;
  for (const [foe, venom] of all) {
    venom.left -= dt;
    venom.next -= dt;
    if (venom.next <= 0 && foe.hp > 0) {
      venom.next = EVERY;
      sting(foe);
    }
    if (foe.hp <= 0 || venom.left <= 0) {
      all.delete(foe);
    }
  }
}

export function poisonViews(): SpriteView[] {
  return [...own<PoisonState>().poisoned.keys()].map((foe) => ({
    sheet: ITEM_SHEET,
    frame: "poison",
    x: enemyCenter(foe)[0],
    y: enemyBox(foe)[1] - ABOVE,
    face: 1,
    layer: "front" as const,
  }));
}
