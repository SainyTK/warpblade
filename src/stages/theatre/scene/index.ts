import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import { hex } from "../../../utils/color";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";
import { stageBoards } from "./floor";
import { drawFootlights } from "./footlights";
import { balconyLedge } from "./ledge";
import { drawHouse } from "./life";
import { drawDust } from "./weather";

export const theatreScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#12060e", "#1e0a14", "#2e101a", "#401820", "#542426", "#6a342c"],
    floor: { lip: "#ffdf9c", edge: "#bf8740", top: "#7c4c34", stone: "#7a1c2c", mortar: "#1c0810" },
    growth: { moss: "#2e1418", tip: "#5a3426", vine: "#4a1824" },
    light: "#ffd080",
    mist: "#c89a90",
  }),
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.6,
  danger: { color: hex("#8a2040"), most: 0.3 },
  painted: { sky: skyUrl, far: farUrl, mid: midUrl, near: nearUrl },
  ground: stageBoards,
  ledge: balconyLedge,
  live: drawHouse,
  ambient: drawFootlights,
  weather: drawDust,
};
