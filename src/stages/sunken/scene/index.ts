import { DEPTH } from "../../../constants/depth";
import { place, viewX } from "../../../engine/frame";
import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";
import { drawBubbles, drawGreatRay, drawLightShafts, drawSchools, drawSeaSnow } from "./deep";
import { courtMosaic } from "./ground";
import { corniceLedge } from "./ledge";

export const sunkenScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#06162c", "#0a2440", "#0e3654", "#144a66", "#1c6074", "#2a7c84"],
    floor: { lip: "#c4e8dc", edge: "#78b0a8", top: "#3a7478", stone: "#224a56", mortar: "#102834" },
    growth: { moss: "#2f7a6a", tip: "#6cc89c", vine: "#2a5c58" },
    light: "#7fe0d0",
    mist: "#9fdcd4",
  }),
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.5,
  danger: { color: 0xa04060, most: 0.35 },
  painted: { sky: skyUrl, far: farUrl, mid: midUrl, near: nearUrl },
  ground: courtMosaic,
  ledge: corniceLedge,
  live(depth, t) {
    if (depth === DEPTH.sky) {
      drawSchools(t);
      drawGreatRay(t);
    }
    if (depth === DEPTH.mid) {
      drawLightShafts(t);
    }
  },
  weather(t) {
    place(viewX(), 0);
    drawSeaSnow(t);
    drawBubbles(t);
    place();
  },
};
