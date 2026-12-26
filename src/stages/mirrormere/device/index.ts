import type { StageHazard } from "../../../types/campaign";
import { inView } from "../../../utils/views";
import { lastWave } from "../foes/effects/lastWave";
import { drawHeroReflections } from "../lake/heroReflection";
import { drawReflection } from "../lake/reflection";
import { drawRipples, resetRipples, updateRipples } from "../lake/ripples";
import { drawMirror } from "./drawMirror";
import { fallWatch } from "./fallWatch";
import { resetMirrors, standingMirrors, updateMirrors } from "./mirrors";

const MARGIN = 50;

const giants = fallWatch("lakegiant", lastWave);

export const mirrormereDevice: StageHazard = {
  reset() {
    resetMirrors();
    resetRipples();
    giants.reset();
  },
  update(dt) {
    updateMirrors(dt);
    updateRipples(dt);
    giants.update();
  },
  drawBack(cameraX, t) {
    for (const m of standingMirrors()) {
      if (inView(cameraX, m.x, MARGIN)) {
        drawMirror(m, t);
      }
    }
  },
  drawFront(cameraX, t) {
    drawReflection(cameraX, t);
    drawHeroReflections(cameraX, t);
    drawRipples(cameraX);
  },
};
