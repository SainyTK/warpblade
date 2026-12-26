import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import { hex } from "../../../utils/color";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";
import { marbleLedge } from "./ledge";
import { drawFarLake, drawLakeAir } from "./life";
import { stillWater } from "./water";

export const mirrormereScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#14244c", "#1e3464", "#2c4678", "#44608e", "#6c80a8", "#a08cac"],
    floor: { lip: "#eef6ff", edge: "#a8c0dc", top: "#4a6490", stone: "#2c4068", mortar: "#101a38" },
    growth: { moss: "#2c5c5c", tip: "#5a9c8c", vine: "#28485c" },
    light: "#c0e4ff",
    mist: "#a8bcdc",
  }),
  stars: 0,
  windows: 0,
  braziers: 0,
  skyTravel: 160,
  mist: 0.85,
  danger: { color: hex("#8a3060"), most: 0.35 },
  ground: stillWater,
  ledge: marbleLedge,
  painted: { sky: skyUrl, far: farUrl, mid: midUrl, near: nearUrl },
  live: drawFarLake,
  weather: drawLakeAir,
};
