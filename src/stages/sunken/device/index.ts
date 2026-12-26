import { GROUND, W } from "../../../constants/stage";
import { addDevice } from "../../../game/devices";
import { game } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { StageHazard } from "../../../types/campaign";
import { clamp } from "../../../utils/math";
import { type BellView, drawBell } from "./drawBell";
import { sendTide } from "./tide";

const BELL_PLACES = [160, 315, 565, 720] as const;
const BELL_REST = 16;
const BELL_BOX = { half: 11, top: 44, bottom: 8 } as const;
const IN_VIEW = 30;

interface Bell {
  x: number;
  rungAt: number;
  face: number;
}

let bells: Bell[] = [];

const returned = (bell: Bell): number => clamp((game.t - bell.rungAt) / BELL_REST);

function ring(bell: Bell, face: number): void {
  Object.assign(bell, { rungAt: game.t, face });
  sfx.chime(0);
  sfx.boom();
  sendTide(bell.x, face);
}

function viewOf(bell: Bell): BellView {
  return { x: bell.x, returned: returned(bell), sinceRung: game.t - bell.rungAt, face: bell.face };
}

export const sunkenDevice: StageHazard = {
  reset() {
    bells = BELL_PLACES.map((x) => ({ x, rungAt: Number.NEGATIVE_INFINITY, face: 1 }));
    for (const bell of bells) {
      addDevice({
        box: () => [bell.x - BELL_BOX.half, GROUND - BELL_BOX.top, bell.x + BELL_BOX.half, GROUND - BELL_BOX.bottom],
        ready: () => returned(bell) >= 1,
        struck: ({ face }) => ring(bell, face),
      });
    }
  },
  update() {},
  drawBack(cameraX, t) {
    for (const bell of bells) {
      if (bell.x > cameraX - IN_VIEW && bell.x < cameraX + W + IN_VIEW) {
        drawBell(viewOf(bell), t);
      }
    }
  },
};
