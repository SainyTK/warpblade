import { DEPTH } from "../../../constants/depth";
import { viewX } from "../../../engine/frame";
import type { SceneDef } from "../../../scene/eras/sceneDef";
import { hex } from "../../../utils/color";
import { paintCavern } from "./cavern";
import { drawChains } from "./chains";
import { paintFloor } from "./floor";
import { litWindows } from "./halls";
import { girderLedge } from "./ledge";
import { drawForgeLight, setWindows } from "./life";
import { paintFoundryFront, paintFoundryNear } from "./near";
import { foundryPalette } from "./palette";
import { NEAR_HALLS } from "./structures";
import { drawForgeWeather, updateForge } from "./weather";

const NEAR_WINDOW_CHANCE = 0.22;

export const foundryScene: SceneDef = {
  palette: foundryPalette,
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.45,
  detail(paint, _r, k) {
    paintCavern(paint, k, foundryPalette(k));
    if (paint.upTo >= DEPTH.floor) paintFloor(paint);
    setWindows(litWindows(NEAR_HALLS, NEAR_WINDOW_CHANCE));
  },
  ledge: girderLedge,
  near: paintFoundryNear,
  front: paintFoundryFront,
  solid: true,
  towers: [],
  danger: { color: hex("#ff7a4a"), most: 0.3 },
  live: drawForgeLight,
  ambient(t) {
    drawChains(viewX(), t);
  },
  weather(t, k) {
    drawForgeWeather(t, k);
  },
  update(dt, _k, arena) {
    if (!arena) updateForge(dt);
  },
};
