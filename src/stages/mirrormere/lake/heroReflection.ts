import { heroViews } from "../../../combat";
import { FW, GROUND, RES } from "../../../constants/stage";
import { color, shakeOffset } from "../../../engine/frame";
import { eachHero } from "../../../game/coopHooks";
import type { SpriteView } from "../../../types/stageView";
import { mix, rgb } from "../../../utils/color";
import { frameOf } from "./heroPixels";
import { waterRows } from "./water";

const OPAQUE = 128;
const STRONGER = 1.25;

const isBody = (view: SpriteView): boolean => (view.layer ?? "body") === "body" && !view.add;

function reflect(view: SpriteView, cameraX: number, t: number): void {
  const shown = frameOf(view);
  if (!shown) {
    return;
  }
  const { pixels, frame } = shown;
  const face = view.face < 0 ? -1 : 1;
  const middle = Math.round((view.x - cameraX + shakeOffset()[0]) * RES);
  const lift = Math.round((GROUND - view.y) * RES);
  for (const { iy, up, share, sway } of waterRows(t)) {
    const row = frame.anchorY - (up - lift);
    if (row < 0 || row >= frame.h) {
      continue;
    }
    for (let column = 0; column < frame.w; column++) {
      const ix = middle + face * (column - frame.anchorX) - Math.round(sway);
      const at = ((frame.y + row) * pixels.width + frame.x + column) * 4;
      if (ix < 0 || ix >= FW || pixels.data[at + 3] < OPAQUE) {
        continue;
      }
      const c = rgb(pixels.data[at], pixels.data[at + 1], pixels.data[at + 2]);
      color[iy * FW + ix] = mix(color[iy * FW + ix], c, Math.min(1, share * STRONGER * (view.alpha ?? 1)));
    }
  }
}

export function drawHeroReflections(cameraX: number, t: number): void {
  eachHero(() => {
    for (const view of heroViews().filter(isBody)) {
      reflect(view, cameraX, t);
    }
  });
}
