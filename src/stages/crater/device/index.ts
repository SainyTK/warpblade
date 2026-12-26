import type { StageHazard } from "../../../types/campaign";
import { inView } from "../../../utils/views";
import { coreBlast } from "../foes/effects/coreBlast";
import { drawStarBack, drawStarFront } from "./drawStar";
import { fallWatch } from "./fallWatch";
import { resetMaw } from "./maw";
import { fallenStars, resetStars, updateStars } from "./stars";

export { closeMouth, feed, openMaw, openMouth, spendFed } from "./maw";
export { dragStars, sendAway } from "./stars";

const MARGIN = 40;

const golems = fallWatch("meteorgolem", coreBlast);

export const craterDevice: StageHazard = {
  reset() {
    resetMaw();
    resetStars();
    golems.reset();
  },
  update(dt) {
    updateStars(dt);
    golems.update();
  },
  drawBack(cameraX, t) {
    for (const star of fallenStars()) {
      if (inView(cameraX, star.x, MARGIN)) {
        drawStarBack(star, t);
      }
    }
  },
  drawFront(cameraX, t) {
    for (const star of fallenStars()) {
      if (inView(cameraX, star.x, MARGIN)) {
        drawStarFront(star, t);
      }
    }
  },
};
