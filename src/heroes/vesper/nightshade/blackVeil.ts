import { addObject, own } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { SHADE_SMOKE } from "./smoke";
import { hide, type VeilState } from "./veil";

const SECONDS = 3.5;
const RADIUS = 52;
const BLIND = 0.3;
const PUFF_EVERY = 0.35;
const HIDE = 0.3;
const UP = 16;

/** a cloud where she stands: foes inside are blind, and she is hidden while she stays in it */
export function blackVeil(): void {
  const x = hero.x;
  const y = hero.y;
  let left = SECONDS;
  let puff = 0;
  sfx.spell("venom");
  addObject({
    tag: "blackVeil",
    step(dt) {
      left -= dt;
      puff -= dt;
      if (puff <= 0) {
        puff = PUFF_EVERY;
        vfx({
          kind: "book",
          book: "smoke",
          x,
          y: y - UP,
          ramp: SHADE_SMOKE,
          size: RADIUS * 1.7,
          life: PUFF_EVERY * 2,
          alpha: 0.5,
          layer: "back",
        });
      }
      for (const foe of game.enemies) {
        if (foe.hp > 0 && Math.abs(foe.x - x) < RADIUS && Math.abs(foe.y - y) < RADIUS) {
          foe.blind = Math.max(foe.blind, BLIND);
        }
      }
      const inside = Math.abs(hero.x - x) < RADIUS && Math.abs(hero.y - y) < RADIUS;
      if (inside && own<VeilState>().exposed <= 0 && own<VeilState>().hidden < HIDE) {
        hide(HIDE);
      }
      return left > 0;
    },
  });
}
