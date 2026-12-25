import { addObject, formRamp, strikeAround } from "../../../combat";
import { hero } from "../../../game/state";
import { dust } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";

const EVERY = 0.22;
const COUNT = 12;
const RINGS = 6;
const FIRST = 24;
const GAP = 30;
const RADIUS = 20;
const POWER = 1.3;

function erupt(x: number, floor: number): void {
  strikeAround(x, floor - 10, RADIUS, { power: POWER, breaks: 1, launch: -220 }, { kind: "burst", move: "burst" });
  vfx({ kind: "book", book: "pillar", x, y: floor - 12, ramp: formRamp(), size: 44, life: 0.26 });
  dust(x, floor, 5);
}

/** after World Splitter the ground keeps breaking outward from where the sword fell, twice over */
export function aftershocks(): void {
  const from = hero.x;
  const floor = hero.y;
  let done = 0;
  let wait = EVERY;
  addObject({
    tag: "aftershock",
    step(dt) {
      wait -= dt;
      if (wait > 0) {
        return true;
      }
      wait = EVERY;
      const d = FIRST + (done % RINGS) * GAP;
      erupt(from - d, floor);
      erupt(from + d, floor);
      sfx.boom();
      done++;
      return done < COUNT;
    },
  });
}
