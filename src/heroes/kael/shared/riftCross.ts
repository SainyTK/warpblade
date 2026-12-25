import { addObject, formRamp, strikeAround } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { swordsOut } from "./sword";

const FUSE = 0.16;
const AGAIN = 0.16;
const RADIUS = 48;
const POWER = 3.1;
const AHEAD = 26;
const CHEST = 17;

function burstAt(x: number, y: number, turn: number): void {
  const ramp = formRamp();
  vfx({ kind: "book", book: "cross", x, y, ramp, size: RADIUS * 2.1, life: 0.26, angle: turn });
  vfx({ kind: "ring", x, y, ramp, radius: RADIUS * 1.1, life: 0.28, bend: 0.8 });
  strikeAround(x, y, RADIUS, { power: POWER, breaks: 1, push: 60 }, { kind: "skill", move: "riftcross" });
  shake(0.14, 2);
  sfx.shatter(1.2);
}

/** two crossing bursts wherever the swords are; with none out, just ahead */
export function riftCross(power = 2): void {
  const spots = swordsOut().map((s) => ({ x: s.x, y: s.y }));
  const at = spots.length ? spots : [{ x: hero.x + hero.face * AHEAD, y: hero.y - CHEST }];
  for (const { x, y } of at) {
    vfx({ kind: "book", book: "rune", x, y, ramp: formRamp(), size: RADIUS * 1.5, life: FUSE + AGAIN });
    let left = FUSE;
    let bursts = 0;
    addObject({
      step(dt) {
        left -= dt;
        if (left > 0) {
          return true;
        }
        burstAt(x, y, bursts * 45);
        bursts++;
        left = AGAIN;
        return bursts < power;
      },
    });
  }
}
