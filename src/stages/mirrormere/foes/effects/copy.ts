import { DUEL_INK } from "../../../../constants/duelLook";
import { GROUND } from "../../../../constants/stage";
import { glow, place } from "../../../../engine/frame";
import { blit, blitRing } from "../../../../engine/sprite";
import { foeArtImage } from "../../../../foeArt";
import { kindOf } from "../../../../game/enemies/kinds";
import { fxRng, game, lights, particles } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import { GLASS } from "../../colors";

const TINT = 0.12;
const PIECES = 20;

export function drawCopy(e: Enemy, x: number, face: number, alpha: number): void {
  const image = foeArtImage(e) ?? kindOf(e.type).draw(e, game.t);
  place();
  blit(image, x, e.y, face < 0, { soft: true, alpha, tint: GLASS[3], tintAmount: TINT });
  blitRing(image, x, e.y, face < 0, 1, () => DUEL_INK.red, alpha);
  glow(x, e.y - 24, 30, GLASS[2], 0.22 * alpha);
}

export function breakGlass(x: number, tall: number, width: number): void {
  for (let i = 0; i < PIECES; i++) {
    particles.spawn(
      PK.SHARD,
      x + fxRng.range(-width, width),
      GROUND - fxRng.range(2, tall),
      fxRng.range(-90, 90),
      -fxRng.range(20, 150),
      fxRng.range(0.35, 0.7),
      { col: fxRng.pick([GLASS[2], GLASS[3], GLASS[4]]), size: fxRng.range(1, 2.6) },
    );
  }
  lights.add(x, GROUND - tall / 2, 40, GLASS[3], 0.6, 0.25);
  sfx.shatter(1.3);
}
