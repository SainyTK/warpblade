import { DEPTH } from "../../../constants/depth";
import { place, viewX } from "../../../engine/frame";
import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import { hex } from "../../../utils/color";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";
import { marketCobbles } from "./ground";
import { awningLedge } from "./ledge";
import { drawEmbers, drawFarFireworks, drawLampGlow, drawPetals, drawSkyLamps } from "./night";

export const lanternScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#120f34", "#1e1444", "#341a52", "#50225c", "#742c62", "#983c64"],
    floor: { lip: "#ffd4a0", edge: "#b8704a", top: "#7c4a44", stone: "#4c3038", mortar: "#201220" },
    growth: { moss: "#5c3440", tip: "#c4705c", vine: "#4a2838" },
    light: "#ffb05c",
    mist: "#c88a90",
  }),
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.3,
  danger: { color: hex("#8a4ad8"), most: 0.35 },
  painted: { sky: skyUrl, far: farUrl, mid: midUrl, near: nearUrl },
  ground: marketCobbles,
  ledge: awningLedge,
  live(depth, t) {
    if (depth === DEPTH.sky) {
      drawFarFireworks(t);
      drawSkyLamps(t);
    }
    if (depth === DEPTH.mid) {
      drawLampGlow(t);
    }
  },
  weather(t) {
    place(viewX(), 0);
    drawEmbers(t);
    drawPetals(t);
    place();
  },
};
