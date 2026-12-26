import { addObject, strikeAround, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { closeWounds, wounded } from "../shared/wounds";
import { strikeDown } from "./cut";

const RIPPLE = 0.04;
const BOLT_GAP = 0.09;
const POWER = 2.4;
const SPLASH = { radius: 28, power: 0.8 } as const;
const THRICE = 3;
const THRICE_BREAKS = 3;

export const woundCap = (): number => (tech("sa_rn_three") > 0 ? THRICE : 1);

export interface Bolt {
  after: number;
  power?: number;
  breaks?: number;
  tag?: string;
}

function strikeBolt(foe: Enemy, { power = POWER, breaks = 1, tag }: Bolt): void {
  const [x, y] = enemyCenter(foe);
  strikeDown(x, y);
  strikeFoe(foe, { power, breaks, push: 20, weight: "heavy", tag }, { kind: "heavy", move: "thunder" });
  if (tech("sa_rn_thunder") > 0) {
    strikeAround(
      x,
      y,
      SPLASH.radius,
      { power: SPLASH.power, weight: "light", tag },
      { kind: "heavy", move: "thunder", but: new Set([foe]) },
    );
  }
}

export function callBolt(foe: Enemy, bolt: Bolt): void {
  let left = bolt.after;
  addObject({
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      strikeBolt(foe, bolt);
      return false;
    },
  });
}

export function thunderOnWounds(): number {
  const due = wounded(hero.x)
    .map((foe) => ({ foe, count: closeWounds(foe) }))
    .filter(({ count }) => count > 0);
  due.forEach(({ foe, count }, i) => {
    for (let n = 1; n <= count; n++) {
      const last = n === THRICE && tech("sa_rn_three") > 1;
      callBolt(foe, { after: i * RIPPLE + (n - 1) * BOLT_GAP, breaks: last ? 1 + THRICE_BREAKS : 1 });
    }
  });
  if (due.length > 0) {
    shake(0.16, 2);
    sfx.thunder();
  }
  return due.length;
}
