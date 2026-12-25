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
  /** after a foe's wounds burst, while it still stands or as it falls */
  after?(foe: Enemy, count: number): void;
}

/** every open wound in the world bursts, the nearest first; wounds opened meanwhile wait for the next sheathe */
export function burstWounds(burst: WoundBurst): number {
  const due = wounded(hero.x).map((foe) => ({ foe, count: closeWounds(foe) }));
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
        burst.after?.(foe, count);
        return false;
      },
    });
  });
  return due.length;
}
