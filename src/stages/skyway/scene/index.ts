import { DEPTH, PLATE_FW } from "../../../constants/depth";
import type { SceneDef } from "../../../scene/eras/sceneDef";
import { LAYER } from "../../../scene/plate";
import { hex } from "../../../utils/color";
import { paintBridge } from "./bridge";
import { paintCloudSea, paintFarBank } from "./cloudSea";
import { paintSkywayFront } from "./front";
import { FAR_ISLANDS, NEAR_ISLANDS, paintIslands } from "./islands";
import { SKYWAY_PALETTE } from "./palette";
import { newPicture, SKY_ROWS } from "./picture";
import { paintSky } from "./sky";
import { headLightning, seaLightning, stormFlash } from "./storm";
import { paintThunderhead } from "./thunderhead";
import { drawWind } from "./weather";

const BEHIND = [LAYER.sky, LAYER.celestial, LAYER.ridge, LAYER.tower] as const;
const FLOOR = [LAYER.ground] as const;

export const skywayScene: SceneDef = {
  palette: SKYWAY_PALETTE,
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.45,
  detail(paint, stream, k) {
    const pic = newPicture();
    paintSky(pic, stream(0), k);
    paintThunderhead(pic, stream(1));
    if (paint.upTo >= DEPTH.far) {
      paintFarBank(pic);
      paintIslands(pic, FAR_ISLANDS, k);
    }
    if (paint.upTo >= DEPTH.mid) paintIslands(pic, NEAR_ISLANDS, k);
    for (let iy = 0; iy < SKY_ROWS; iy++)
      for (let ix = 0; ix < PLATE_FW; ix++) paint.put(ix, iy, pic[iy * PLATE_FW + ix], BEHIND);
    if (paint.upTo < DEPTH.floor) return;
    paintBridge((i, c) => {
      const ix = i % PLATE_FW;
      paint.put(ix, (i - ix) / PLATE_FW, c, FLOOR);
    });
  },
  near: paintCloudSea,
  front: paintSkywayFront,
  solid: true,
  towers: [],
  danger: { color: hex("#b07ae8"), most: 0.5 },
  live(depth, t) {
    if (depth === DEPTH.sky) headLightning(t);
    if (depth === DEPTH.near) seaLightning(t);
  },
  weather(t) {
    drawWind(t);
  },
  flash: stormFlash,
};
