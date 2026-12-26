import { place } from "../../../engine/frame";
import type { StageHazard } from "../../../types/campaign";
import { drawMirror } from "./drawMirror";
import { drawNoonWards } from "./drawWard";
import { mirrorsNow, resetMirrors, updateMirrors } from "./mirrors";

export const dunesDevice: StageHazard = {
  reset: resetMirrors,
  update: updateMirrors,
  drawBack(_cameraX, t) {
    place();
    for (const mirror of mirrorsNow()) {
      drawMirror(mirror, t);
    }
  },
  drawFront(_cameraX, t) {
    place();
    drawNoonWards(t);
  },
};
