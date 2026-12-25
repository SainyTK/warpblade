import { DEPTH } from "../../../constants/depth";
import type { SceneDef } from "../../../scene/eras/sceneDef";
import { hex } from "../../../utils/color";
import { paintCave } from "./cave";
import { paintFloor } from "./floor";
import { paintGlacierFront } from "./front";
import { drawCaveLight } from "./light";
import { glacierPalette } from "./palette";
import { drawSnow } from "./snow";
import { paintStrata } from "./strata";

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
  front: paintGlacierFront,
  solid: true,
  towers: [],
  danger: { color: hex("#a890ff"), most: 0.45 },
  live: drawCaveLight,
  weather: drawSnow,
};
