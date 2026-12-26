import { addObject, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { closeWounds, woundsOn } from "../shared/wounds";
import { shapeBurst } from "./burstShape";
import { FULL_WOUNDS } from "./cap";
import { petalBurst } from "./cut";

const AFTER = 0.09;
const POWER = 1.3;
const BREAKS = 0.5;
const PER_LINK = 0.15;
const MOST_LINKS = 5;

export interface Reaction {
  spent: Set<Enemy>;
  links: number;
}

export type PassOn = (from: Enemy, count: number, reaction: Reaction) => void;

export const setsOff = (foe: Enemy, reaction: Reaction): boolean =>
  tech("sa_pb_chain") > 0 && woundsOn(foe) >= FULL_WOUNDS && !reaction.spent.has(foe);

export function setOff(foe: Enemy, reaction: Reaction, passOn: PassOn): void {
  reaction.spent.add(foe);
  reaction.links++;
  const gain = tech("sa_pb_chain") > 1 ? 1 + PER_LINK * Math.min(MOST_LINKS, reaction.links) : 1;
  let left = AFTER;
  addObject({
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      const count = closeWounds(foe);
      const [x, y] = enemyCenter(foe);
      petalBurst(x, y, count);
      sfx.chime(Math.min(MOST_LINKS, reaction.links) + 2);
      const blow = shapeBurst(
        { power: POWER * count * gain, breaks: BREAKS * count, push: 30, weight: "heavy" },
        foe,
        count,
      );
      strikeFoe(foe, blow, { kind: "heavy", move: "sheathe", fromX: x });
      passOn(foe, count, reaction);
      return false;
    },
  });
}
