import { place } from "../../../engine/frame";
import { addDevice } from "../../../game/devices";
import { game } from "../../../game/state";
import { dust } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { StageHazard } from "../../../types/campaign";
import { inView } from "../../../utils/views";
import { forgetKnight } from "../knight";
import { drawPlanted } from "./drawPlanted";
import { sendSword } from "./flight";
import { SWORD_SITES } from "./sites";

const RETURN = 13;
const MARGIN = 40;
const HALF = 8;
const TALL = 34;

let struckAt: number[] = [];

const since = (i: number): number => game.t - struckAt[i];
const stands = (i: number): boolean => since(i) >= RETURN;

export const firstriftDevice: StageHazard = {
  reset() {
    struckAt = SWORD_SITES.map(() => Number.NEGATIVE_INFINITY);
    forgetKnight();
    SWORD_SITES.forEach(({ x, y }, i) => {
      addDevice({
        box: () => [x - HALF, y - TALL, x + HALF, y],
        ready: () => stands(i),
        struck({ face }) {
          struckAt[i] = game.t;
          sendSword(x, face);
        },
      });
    });
  },
  update(dt) {
    SWORD_SITES.forEach(({ x, y }, i) => {
      if (stands(i) && since(i) - dt < RETURN) {
        dust(x, y, 5);
        sfx.block();
      }
    });
  },
  drawBack(cameraX, t) {
    place();
    SWORD_SITES.forEach((site, i) => {
      if (inView(cameraX, site.x, MARGIN)) {
        drawPlanted(site, Math.min(1, since(i) / RETURN), since(i) - RETURN, t);
      }
    });
  },
};
