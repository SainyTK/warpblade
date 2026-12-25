import { ascended, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { WoundBurst } from "../shared/burstWounds";
import { openWound, woundsOn } from "../shared/wounds";
import { petalBurst, petalJump } from "./cut";

export const PETAL_CAP = 5;
const REACH = { near: 90, far: 180 } as const;

const reach = (): number => (tech("sa_pb_bloom") > 0 ? REACH.far : REACH.near);

/** the foe a wound jumps to: near, still standing, not set off by this sheathe, the least wounded first */
function nextFoe(from: Enemy, skip: ReadonlySet<Enemy>): Enemy | null {
  const [fx] = enemyCenter(from);
  const near = game.enemies.filter(
    (e) => e !== from && e.hp > 0 && !skip.has(e) && Math.abs(enemyCenter(e)[0] - fx) <= reach(),
  );
  near.sort((a, b) => woundsOn(a) - woundsOn(b) || Math.abs(a.x - from.x) - Math.abs(b.x - from.x));
  return near.find((e) => woundsOn(e) < PETAL_CAP) ?? null;
}

/** give wounds out from a foe to those near it, one at a time */
export function passWounds(from: Enemy, count: number, skip: ReadonlySet<Enemy>): void {
  const [x, y] = enemyCenter(from);
  for (let i = 0; i < count; i++) {
    const to = nextFoe(from, skip);
    if (!to) {
      return;
    }
    const [tx, ty] = enemyCenter(to);
    petalJump(x, y, tx, ty);
    openWound(to, 1, PETAL_CAP);
  }
}

export const PETAL_BURST: WoundBurst = {
  power: 1.3,
  breaks: 0.5,
  move: "sheathe",
  picture: petalBurst,
  after(foe, count, due) {
    passWounds(foe, count * (tech("sa_pb_bloom") > 1 ? 2 : 1), due);
    if (ascended("sa_asc_spring") && foe.hp > 0) {
      openWound(foe, 1, PETAL_CAP);
    }
  },
};
