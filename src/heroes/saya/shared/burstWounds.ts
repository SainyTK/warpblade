import { addObject, strikeFoe } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { closeWounds, wounded } from "./wounds";

const RIPPLE = 0.035;

/** how a class's wounds burst: the blow for each wound, and the picture */
export interface WoundBurst {
  power: number;
  breaks: number;
  move: string;
  picture(x: number, y: number, count: number): void;
  /** after a foe's wounds burst; `due` is every foe this sheathe set off */
  after?(foe: Enemy, count: number, due: ReadonlySet<Enemy>): void;
}

/** every open wound bursts, the nearest first, or only one foe's; wounds opened meanwhile wait for the next sheathe */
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
        strikeFoe(
          foe,
          { power: burst.power * count, breaks: burst.breaks * count, push: 30, weight: "heavy" },
          { kind: "heavy", move: burst.move, fromX: x },
        );
        burst.after?.(foe, count, set);
        return false;
      },
    });
  });
  return due.length;
}
