import { DEPTH } from "../../../constants/depth";
import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintBackdrop } from "./backdrop";
import { paintFloor } from "./floor";
import { drawBlightWeather, drawFarGlows, drawHangingRoots } from "./life";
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
