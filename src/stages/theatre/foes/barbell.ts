import { GROUND } from "../../../constants/stage";
import { disc, fleck, glow, hairline, place } from "../../../engine/frame";
import { clampStageX } from "../../../game/adventure";
import { eachStanding, heroSlot } from "../../../game/coopHooks";
import { hurtHero } from "../../../game/hurtHero";
import { game } from "../../../game/state";
import { boxHit, dust, heroBox } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { WHITE } from "../../../utils/color";
import { clamp } from "../../../utils/math";
import { IRON } from "../inks";

const BELL = { radius: 9, speed: 164, reach: 200, hit: 13, fade: 0.14, ink: 0x040208 } as const;
const BAR = { back: 13, up: 4, far: 0.82, shades: [BELL.ink, IRON[3], IRON[2], BELL.ink] } as const;
const DUST_EVERY = 16;

function drawBall(x: number, foot: number, size: number, turn: number): void {
  const y = foot - size;
  disc(x, y, size + 0.8, BELL.ink, 1);
  disc(x, y, size, IRON[1], 1);
  disc(x - size * 0.2, y - size * 0.25, size * 0.68, IRON[2], 1);
  disc(x - size * 0.35, y - size * 0.4, size * 0.3, IRON[3], 1);
  fleck(x - size * 0.4, y - size * 0.5, WHITE);
  const [dx, dy] = [Math.cos(turn) * size * 0.8, Math.sin(turn) * size * 0.8];
  hairline(x - dx, y - dy, x + dx, y + dy, IRON[0], 0.7);
  disc(x, y, size * 0.24, IRON[4], 1);
}

export function bowlBarbell(e: Enemy, ahead: number): void {
  const dir = e.face;
  const start = e.x + dir * ahead;
  const damage = BELL.hit * e.power;
  const met = new Set<number>();
  let gone = 0;
  let dusted = 0;
  sfx.boom();
  game.fx.push({
    update(dt) {
      gone += BELL.speed * dt;
      const x = start + dir * gone;
      if (gone - dusted > DUST_EVERY) {
        dusted = gone;
        dust(x - dir * BELL.radius, GROUND, 1, -dir);
      }
      eachStanding(() => {
        const half = BELL.radius * 0.8;
        const box = [x - half, GROUND - BELL.radius * 1.8, x + half, GROUND] as const;
        if (met.has(heroSlot()) || !boxHit(box, heroBox())) {
          return;
        }
        met.add(heroSlot());
        hurtHero(damage, x - dir * half);
      });
      return gone < BELL.reach && clampStageX(x, 4) === x;
    },
    draw() {
      place();
      const x = start + dir * gone;
      const size = BELL.radius * clamp((BELL.reach - gone) / (BELL.speed * BELL.fade));
      const turn = (gone / BELL.radius) * dir;
      const far = x - dir * BAR.back;
      drawBall(far, GROUND - BAR.up, size * BAR.far, turn);
      for (const [row, c] of BAR.shades.entries()) {
        hairline(far, GROUND - BAR.up - size * BAR.far + row / 2 - 1, x, GROUND - size + row / 2 - 1, c);
      }
      drawBall(x, GROUND, size, turn);
      glow(x, GROUND - size, size * 2, IRON[4], 0.2);
    },
  });
}
