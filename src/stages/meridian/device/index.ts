import { place } from "../../../engine/frame";
import { addDevice } from "../../../game/devices";
import type { StageHazard } from "../../../types/campaign";
import { inView } from "../../../utils/views";
import { CLOCK_XS } from "../layout";
import { type Clock, clockBox, clockReady, freshClock, ring, wind } from "./clock";
import { drawClock } from "./drawClock";
import { drawSlowDial, endSlow, slowTime, stepSlow } from "./slowTime";

const MARGIN = 30;

let clocks: readonly Clock[] = [];

export const meridianDevice: StageHazard = {
  reset() {
    endSlow();
    clocks = CLOCK_XS.map((x, i) => freshClock(x, i / CLOCK_XS.length));
    for (const clock of clocks) {
      addDevice({
        box: () => clockBox(clock),
        ready: () => clockReady(clock),
        struck() {
          ring(clock);
          slowTime(clock.x);
        },
      });
    }
  },
  update(dt) {
    stepSlow(dt);
    for (const clock of clocks) {
      wind(clock, dt);
    }
  },
  drawBack(cameraX, t) {
    drawSlowDial(cameraX, t);
    place();
    for (const clock of clocks) {
      if (inView(cameraX, clock.x, MARGIN)) {
        drawClock(clock, t);
      }
    }
  },
};
