import { DEPTH } from "../../../constants/depth";
import type { SceneDef } from "../../../scene/eras/sceneDef";
import { hex } from "../../../utils/color";
import { paintBridge } from "./bridge";
import { paintCloudSea, paintFarBank } from "./cloudSea";
import { paintSkywayFront } from "./front";
import { FAR_ISLANDS, NEAR_ISLANDS, paintIslands } from "./islands";
import { SKYWAY_PALETTE } from "./palette";
import { paintSky } from "./sky";
import { headLightning, seaLightning, stormFlash } from "./storm";
import { paintThunderhead } from "./thunderhead";
import { drawWind } from "./weather";

export const skywayScene: SceneDef = {
  palette: SKYWAY_PALETTE,
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.45,
  detail(paint, stream, k) {
    const pic = paint.plate;
    if (paint.upTo === DEPTH.sky) {
      paintSky(pic, stream(0), k);
      paintThunderhead(pic, stream(1));
    } else if (paint.upTo === DEPTH.far) {
      paintFarBank(pic);
      paintIslands(pic, FAR_ISLANDS, k);
    } else if (paint.upTo === DEPTH.mid) paintIslands(pic, NEAR_ISLANDS, k);
    else paintBridge(pic);
  },
  skyTravel: 70,
  near: paintCloudSea,
  front: paintSkywayFront,
  solid: true,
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
