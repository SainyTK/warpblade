import { blit } from "../../../engine/sprite";
import { foeArtImage } from "../../../foeArt";
import { eachStanding, heroSlot } from "../../../game/coopHooks";
import { hurtHero } from "../../../game/hurtHero";
import { game } from "../../../game/state";
import { boxHit, heroBox } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Color } from "../../../types/color";
import type { Enemy } from "../../../types/enemy";
import type { SpriteImage } from "../../../types/sprite";
import type { VfxRamp } from "../../../types/stageView";
import type { Box } from "../../../types/world";
import { clamp } from "../../../utils/math";
import { vfx } from "../../../vfx";

const LIVE = 0.12;
const FADE = 0.2;
const TINT = 0.72;
const WAITING = 0.55;

export interface Echo {
  after: number;
  box: Box;
  hit: number;
  tint: Color;
  ramp: VfxRamp;
}

export function leaveEcho(e: Enemy, echo: Echo): void {
  const { x, y, face } = e;
  const damage = echo.hit * e.power;
  const met = new Set<number>();
  let image: SpriteImage | null = null;
  let t = 0;
  const [x0, y0, x1, y1] = echo.box;
  const box: Box = face > 0 ? [x + x0, y + y0, x + x1, y + y1] : [x - x1, y + y0, x - x0, y + y1];
  const cut = (): void => {
    vfx({
      kind: "arc",
      x: x + face * 8,
      y: y - 20,
      face,
      ramp: echo.ramp,
      radius: 36,
      from: -120,
      to: 40,
      width: 8,
      squash: 0.7,
      life: 0.2,
    });
    sfx.swing(0.8);
  };
  game.fx.push({
    update(dt) {
      const before = t;
      t += dt;
      if (e.hp <= 0 || e.duel.broken > 0) {
        return false;
      }
      if (before < echo.after && t >= echo.after) {
        cut();
      }
      if (t >= echo.after && t < echo.after + LIVE) {
        eachStanding(() => {
          if (!met.has(heroSlot()) && boxHit(box, heroBox())) {
            met.add(heroSlot());
            hurtHero(damage, x);
          }
        });
      }
      return t < echo.after + LIVE + FADE;
    },
    draw() {},
    drawBack() {
      image ??= foeArtImage(e);
      if (!image) {
        return;
      }
      const out = clamp((echo.after + LIVE + FADE - t) / FADE);
      const alpha = (t < echo.after ? WAITING * (0.5 + 0.5 * (t / echo.after)) : 0.9) * out;
      blit(image, x, y, face < 0, { tint: echo.tint, tintAmount: TINT, alpha, soft: true });
    },
  });
}
