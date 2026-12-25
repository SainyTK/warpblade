import { bodyView, formRamp } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { SpriteView } from "../../../types/stageView";
import { vfx } from "../../../vfx";
import type { Glint } from "./timing";

const HILT = { ahead: 5, up: 17 } as const;
const STAR = { wide: 20, tall: 11, width: 3, life: 0.18 } as const;

/** the blade shows at the mouth of the scabbard: a hard star of light at the hilt and a keen ring */
export function glintFlash(span: number): void {
  const ramp = formRamp();
  const x = hero.x + hero.face * HILT.ahead;
  const y = hero.y - HILT.up;
  const life = Math.max(STAR.life, span);
  vfx({ kind: "line", x: x - STAR.wide, y, toX: x + STAR.wide, toY: y, width: STAR.width, ramp, life, layer: "front" });
  vfx({ kind: "line", x, y: y - STAR.tall, toX: x, toY: y + STAR.tall, width: STAR.width, ramp, life, layer: "front" });
  vfx({ kind: "book", book: "burst", x, y, ramp, size: 26, life: 0.16, angle: 45, layer: "front" });
  vfx({ kind: "ring", x, y, ramp, radius: 18, life: 0.2, bend: 0.25 });
  vfx({ kind: "sparks", x, y, ramp, count: 6, face: hero.face, angle: 30, spread: 80, speed: 90, life: 0.16 });
  sfx.chime(6);
  sfx.block();
}

/** while the glint lasts, a rim of light around the body */
export function glintViews(t: number, glint: Glint): SpriteView[] {
  if (t < glint.at || t > glint.at + glint.span) {
    return [];
  }
  return [{ ...bodyView(), rim: formRamp()[0], layer: "back" }];
}
