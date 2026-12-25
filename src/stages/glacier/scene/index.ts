import { DEPTH } from "../../../constants/depth";
import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintCave } from "./cave";
import { paintFloor } from "./floor";
import { drawCaveLight } from "./light";
import { glacierPalette } from "./palette";
import { drawSnow } from "./snow";
import { paintIcicleFront, paintStrata } from "./strata";

export const glacierScene: SceneDef = {
  palette: glacierPalette,
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.55,
  detail(paint, _r, k) {
    const P = glacierPalette(k);
    paintCave(paint, k, P);
    if (paint.upTo >= DEPTH.floor) paintFloor(paint);
  },
  near(sheet, k) {
    paintStrata(sheet, glacierPalette(k));
  },
  front: paintIcicleFront,
  live: drawCaveLight,
  weather: drawSnow,
};
