import { DEPTH } from "../../../constants/depth";
import type { SceneDef } from "../../../scene/eras/sceneDef";
import { hex } from "../../../utils/color";
import { paintBackdrop } from "./backdrop";
import { paintFloor } from "./floor";
import { drawBlightWeather, drawFarGlows, drawHangingRoots } from "./life";
import { paintBlightFront, paintBlightNear } from "./near";
import { blightPalette } from "./palette";
import { sceneTones } from "./tones";

export const blightScene: SceneDef = {
  palette: blightPalette,
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.75,
  detail(paint, _r, k) {
    const P = blightPalette(k);
    const T = sceneTones(k);
    paintBackdrop(paint, P, T);
    if (paint.upTo >= DEPTH.floor) paintFloor(paint, P, T);
  },
  near: (sheet, k) => paintBlightNear(sheet, blightPalette(k), sceneTones(k)),
  front: (sheet, k) => paintBlightFront(sheet, sceneTones(k)),
  solid: true,
  danger: { color: hex("#e0708a"), most: 0.35 },
  live(depth, t, k) {
    if (depth === DEPTH.mid) drawFarGlows(t, k, sceneTones(k));
  },
  ambient(t, k) {
    drawHangingRoots(t, sceneTones(k));
  },
  towers: [],
  weather(t, k) {
    drawBlightWeather(t, sceneTones(k));
  },
};
