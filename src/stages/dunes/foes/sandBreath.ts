import { GROUND } from "../../../constants/stage";
import { fleck, glow, hairline, place } from "../../../engine/frame";
import { eachStanding } from "../../../game/coopHooks";
import { game, hero } from "../../../game/state";
import { moveHeroX } from "../../../game/terrain";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import { grain } from "../../../utils/grain";
import { clamp } from "../../../utils/math";
import { MOLTEN_RAMP, SAND_RAMP } from "../colors";

const PULL = { reach: 190, speed: 82, mouth: 46 } as const;
const STREAKS = 26;
const HEIGHT = 46;
const RUSH = 1.7;
const [, , GRAIN, PALE] = SAND_RAMP;
const FURNACE = MOLTEN_RAMP[2];

function drawStreaks(e: Enemy, t: number, k: number): void {
  const mouth = e.x + e.face * PULL.mouth;
  place();
  for (let i = 0; i < STREAKS; i++) {
    const u = (t * RUSH + grain(i, 5)) % 1;
    const far = (1 - u) * PULL.reach;
    const lift = (6 + grain(i, 7) * HEIGHT) * (0.35 + 0.65 * (1 - u));
    const x = mouth + e.face * far;
    const y = GROUND - 14 - (lift - 14) * (1 - u * 0.5);
    const tail = 5 + 12 * u;
    hairline(x + e.face * tail, y - tail * 0.08, x, y, i % 3 ? GRAIN : PALE, k * (0.3 + 0.7 * u));
    fleck(x, y, PALE, k);
  }
  glow(mouth, GROUND - 22, 30, FURNACE, 0.45 * k);
}

export function drawBreath(e: Enemy, seconds: number): void {
  let t = 0;
  const effect: Effect = {
    update(dt) {
      t += dt;
      if (e.state !== "swipe" || e.hp <= 0) {
        return false;
      }
      eachStanding(() => {
        const ahead = (hero.x - e.x) * e.face;
        if (hero.state !== "dead" && ahead > PULL.mouth && ahead < PULL.reach) {
          hero.x = moveHeroX(hero.x, hero.y, hero.x - e.face * PULL.speed * dt);
        }
      });
      return t < seconds;
    },
    draw: () => drawStreaks(e, t, clamp(t * 8) * clamp((seconds - t) * 8)),
  };
  game.fx.push(effect);
}
