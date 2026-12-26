import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import { hex } from "../../../utils/color";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";
import { brassPlates } from "./floor";
import { pipeLedge } from "./ledge";
import { drawCityLight, drawCityWork } from "./life";
import { drawSoot } from "./weather";

export const meridianScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#1e1a48", "#3a2358", "#5c2f62", "#8a4060", "#b8584e", "#d8804a"],
    floor: { lip: "#ffd89a", edge: "#b9803e", top: "#6c4a46", stone: "#40303e", mortar: "#170f1c" },
    growth: { moss: "#2c1c24", tip: "#5a3c34", vine: "#5a3c40" },
    light: "#ffc070",
    mist: "#e8b8a0",
  }),
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.7,
  danger: { color: hex("#c04030"), most: 0.3 },
  painted: { sky: skyUrl, far: farUrl, mid: midUrl, near: nearUrl },
  ground: brassPlates,
  ledge: pipeLedge,
  live: drawCityWork,
  ambient: drawCityLight,
  weather: drawSoot,
};
