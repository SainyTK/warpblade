import { FW, GROUND, RES } from "../../../constants/stage";
import { color, shakeOffset } from "../../../engine/frame";
import { mix } from "../../../utils/color";
import { waterRows } from "./water";

const SLANT = { long: 0.045, most: 0.8 } as const;

export function drawReflection(cameraX: number, t: number): void {
  const horizon = Math.round((GROUND + shakeOffset()[1]) * RES);
  const scroll = Math.round(cameraX * RES);
  for (const { iy, up, share, sway } of waterRows(t)) {
    const from = (horizon - up) * FW;
    if (from < 0) {
      return;
    }
    const to = iy * FW;
    for (let ix = 0; ix < FW; ix++) {
      const slant = Math.round(sway + Math.sin((ix + scroll) * SLANT.long + t) * SLANT.most);
      const sx = Math.min(FW - 1, Math.max(0, ix + slant));
      color[to + ix] = mix(color[to + ix], color[from + sx], share);
    }
  }
}
