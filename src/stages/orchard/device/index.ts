import { place } from "../../../engine/frame";
import type { StageHazard } from "../../../types/campaign";
import { bellsNow, resetBells, updateBells } from "./bells";
import { drawBell } from "./drawBell";
import { drawRisen } from "./drawRisen";

export const orchardDevice: StageHazard = {
  reset: resetBells,
  update: updateBells,
  drawBack(_cameraX, t) {
    place();
    for (const bell of bellsNow()) {
      drawBell(bell, t);
    }
  },
  drawFront(_cameraX, t) {
    place();
    drawRisen(t);
  },
};
