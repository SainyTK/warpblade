import { addObject, strikeFoe } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { HitSpec, Landed } from "../../../types/moves";
import { closeWounds, wounded } from "./wounds";

const RIPPLE = 0.035;

export type BurstBlow = Omit<HitSpec, "at" | "box">;

export interface WoundBurst {
  power: number;
  breaks: number;
  move: string;
  picture(x: number, y: number, count: number): void;
  shape?(blow: BurstBlow, foe: Enemy, count: number): BurstBlow;
  after?(foe: Enemy, count: number, due: ReadonlySet<Enemy>, hit: Landed | null): void;
}

export function burstWounds(burst: WoundBurst, only?: Enemy): number {
  const foes = only ? [only] : wounded(hero.x);
  const due = foes.map((foe) => ({ foe, count: closeWounds(foe) })).filter(({ count }) => count > 0);
  const set: ReadonlySet<Enemy> = new Set(due.map(({ foe }) => foe));
  due.forEach(({ foe, count }, i) => {
    let left = i * RIPPLE;
    addObject({
      step(dt) {
        left -= dt;
        if (left > 0) {
          return true;
        }
        const [x, y] = enemyCenter(foe);
        burst.picture(x, y, count);
        const plain: BurstBlow = {
          power: burst.power * count,
          breaks: burst.breaks * count,
          push: 30,
          weight: "heavy",
        };
        const blow = burst.shape?.(plain, foe, count) ?? plain;
        const hit = strikeFoe(foe, blow, { kind: "heavy", move: burst.move, fromX: x });
        burst.after?.(foe, count, set, hit);
        return false;
      },
    });
  });
  return due.length;
}
