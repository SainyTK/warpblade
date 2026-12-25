import { addObject, strikeAround, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { closeWounds, wounded } from "../shared/wounds";
import { strikeDown } from "./cut";

const RIPPLE = 0.04;
const POWER = 2.4;
const SPLASH = { radius: 28, power: 0.8 } as const;

/** lightning falls on every open wound, the nearest first */
export function thunderOnWounds(): number {
  const due = wounded(hero.x).filter((foe) => closeWounds(foe) > 0);
  due.forEach((foe, i) => {
    let left = i * RIPPLE;
    addObject({
      step(dt) {
        left -= dt;
        if (left > 0) {
          return true;
        }
        const [x, y] = enemyCenter(foe);
        strikeDown(x, y);
        strikeFoe(foe, { power: POWER, breaks: 1, push: 20, weight: "heavy" }, { kind: "heavy", move: "thunder" });
        if (tech("sa_rn_thunder") > 0) {
          strikeAround(
            x,
            y,
            SPLASH.radius,
            { power: SPLASH.power, weight: "light" },
            { kind: "heavy", move: "thunder", but: new Set([foe]) },
          );
        }
        return false;
      },
    });
  });
  if (due.length > 0) {
    shake(0.16, 2);
    sfx.thunder();
  }
  return due.length;
}
