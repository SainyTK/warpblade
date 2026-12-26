import { ascended, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { WoundBurst } from "../shared/burstWounds";
import { openWound, woundsOn } from "../shared/wounds";
import { shapeBurst } from "./burstShape";
import { petalCap, singleBloom } from "./cap";
import { type Reaction, setOff, setsOff } from "./chainBlossom";
import { petalBurst, petalJump } from "./cut";
import { strikeAlone } from "./loneBlossom";

const REACH = { near: 90, far: 180 } as const;
const NO_ONE: ReadonlySet<Enemy> = new Set();

const reach = (): number => (tech("sa_pb_bloom") > 0 ? REACH.far : REACH.near);

function nextFoe(from: Enemy, skip: ReadonlySet<Enemy>): Enemy | null {
  const [fx] = enemyCenter(from);
  const near = game.enemies.filter(
    (e) => e !== from && e.hp > 0 && !skip.has(e) && Math.abs(enemyCenter(e)[0] - fx) <= reach(),
  );
  const fullestFirst = tech("sa_pb_chain") > 0 ? -1 : 1;
  near.sort((a, b) => (woundsOn(a) - woundsOn(b)) * fullestFirst || Math.abs(a.x - from.x) - Math.abs(b.x - from.x));
  return near.find((e) => woundsOn(e) < petalCap()) ?? null;
}

function jumpOn(from: Enemy, count: number, reaction: Reaction): number {
  if (singleBloom()) {
    return 0;
  }
  const [x, y] = enemyCenter(from);
  for (let i = 0; i < count; i++) {
    const to = nextFoe(from, reaction.spent);
    if (!to) {
      return i;
    }
    const [tx, ty] = enemyCenter(to);
    petalJump(x, y, tx, ty);
    openWound(to, 1, petalCap());
    if (setsOff(to, reaction)) {
      setOff(to, reaction, spreadFrom);
    }
  }
  return count;
}

function spreadFrom(foe: Enemy, count: number, reaction: Reaction): void {
  const jumping = count * (tech("sa_pb_bloom") > 1 ? 2 : 1);
  const jumped = jumpOn(foe, jumping, reaction);
  strikeAlone(foe, Math.min(count, jumping - jumped));
}

export function passWounds(from: Enemy, count: number): void {
  jumpOn(from, count, { spent: new Set(NO_ONE), links: 0 });
}

export const PETAL_BURST: WoundBurst = {
  power: 1.3,
  breaks: 0.5,
  move: "sheathe",
  picture: petalBurst,
  shape: shapeBurst,
  after(foe, count, due, hit) {
    spreadFrom(foe, count, { spent: new Set(due), links: 0 });
    if (foe.hp <= 0) {
      return;
    }
    if (hit?.broke && tech("sa_pb_full") > 1) {
      openWound(foe, count, petalCap());
    }
    if (ascended("sa_asc_spring")) {
      openWound(foe, 1, petalCap());
    }
  },
};
