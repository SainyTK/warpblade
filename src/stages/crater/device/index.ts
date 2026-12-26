import type { StageHazard } from "../../../types/campaign";
import { inView } from "../../../utils/views";
import { drawStarBack, drawStarFront } from "./drawStar";
import { resetMaw } from "./maw";
import { fallenStars, resetStars, updateStars } from "./stars";

export { closeMouth, feed, openMaw, openMouth, spendFed } from "./maw";
export { dragStars, sendAway } from "./stars";

const MARGIN = 40;

export const craterDevice: StageHazard = {
  reset() {
    resetMaw();
    resetStars();
  },
  update(dt) {
    updateStars(dt);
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
