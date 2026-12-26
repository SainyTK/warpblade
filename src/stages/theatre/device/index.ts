import { place } from "../../../engine/frame";
import { addDevice } from "../../../game/devices";
import { lowerVantage, raiseVantage } from "../../../game/vantages";
import type { StageHazard } from "../../../types/campaign";
import { inView } from "../../../utils/views";
import { LAMP_XS } from "../layout";
import { drawLight } from "./drawLight";
import { drawStand } from "./drawStand";
import { burn, freshLamp, type Lamp, lampBox, lampReady, swing } from "./lamp";
import { drawHeroShine } from "./shine";

const MARGIN = { stand: 24, light: 170 } as const;

let lamps: readonly Lamp[] = [];

function putOut(): void {
  for (const lamp of lamps) {
    lowerVantage(lamp.vantage);
  }
}

export const theatreDevice: StageHazard = {
  reset() {
    putOut();
    lamps = LAMP_XS.map(freshLamp);
    for (const lamp of lamps) {
      raiseVantage(lamp.vantage);
      addDevice({
        box: () => lampBox(lamp),
        ready: () => lampReady(lamp),
        struck: ({ face }) => swing(lamp, face),
      });
    }
  },
  update(dt) {
    for (const lamp of lamps) {
      burn(lamp, dt);
    }
  },
  drawBack(cameraX, t) {
    place();
    for (const lamp of lamps) {
      if (inView(cameraX, lamp.x, MARGIN.light)) {
        drawLight(lamp, t);
      }
      if (inView(cameraX, lamp.x, MARGIN.stand)) {
        drawStand(lamp, t);
      }
    }
  },
  drawFront(cameraX, t) {
    place();
    for (const lamp of lamps) {
      if (inView(cameraX, lamp.x, MARGIN.light)) {
        drawHeroShine(lamp, t);
      }
    }
  },
};
