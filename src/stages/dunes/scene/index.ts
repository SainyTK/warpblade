import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";
import { paintGlassFloor } from "./glassFloor";
import { drawBlownSand, drawHeat, drawNoonLayer, drawWisps } from "./noonLight";
import { templeShelf } from "./shelf";

export const dunesScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#123a78", "#17559a", "#1c78ac", "#3a9cae", "#9cb898", "#e0b878"],
    floor: { lip: "#fff3c4", edge: "#f6c868", top: "#d0903c", stone: "#7c4c24", mortar: "#3c1e0e" },
    growth: { moss: "#6e4a24", tip: "#a87c40", vine: "#5a3818" },
    light: "#ffd45a",
    mist: "#ffd890",
  }),
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.35,
  danger: { color: 0xc04028, most: 0.32 },
  painted: { sky: skyUrl, far: farUrl, mid: midUrl, near: nearUrl },
  detail: paintGlassFloor,
  ledge: templeShelf,
  live: drawNoonLayer,
  ambient(t) {
    drawHeat(t);
    drawWisps(t);
  },
  weather: drawBlownSand,
};
