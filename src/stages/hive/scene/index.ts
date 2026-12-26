import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";
import { combFloor } from "./ground";
import { drawHiveDepth, drawHiveLight, drawPollen } from "./life";

export const hiveScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#1a0c06", "#2c1608", "#48240a", "#6e3a0e", "#985414", "#c4761e"],
    floor: { lip: "#ffe6a0", edge: "#d08a2c", top: "#8a4c18", stone: "#532a10", mortar: "#1c0d08" },
    growth: { moss: "#b06a1a", tip: "#ffc84a", vine: "#7a4412" },
    light: "#ffc23d",
    mist: "#e8a848",
  }),
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.35,
  danger: { color: 0xb02a30, most: 0.34 },
  ground: combFloor,
  live: drawHiveDepth,
  ambient: drawHiveLight,
  weather: drawPollen,
  painted: { sky: skyUrl, far: farUrl, mid: midUrl, near: nearUrl },
};
