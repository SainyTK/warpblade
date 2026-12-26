import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";
import { paintGraveSoil } from "./graveSoil";
import { drawOrchardLayer, drawPetals, drawWisps } from "./nightMist";
import { spineBough } from "./spineBough";

export const orchardScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#04140e", "#08201a", "#103026", "#1c4836", "#346c4c", "#64a074"],
    floor: { lip: "#dcf6cc", edge: "#94c890", top: "#5c9468", stone: "#25382e", mortar: "#0c1414" },
    growth: { moss: "#5c9468", tip: "#c4eab4", vine: "#345c46" },
    light: "#a8f0b0",
    mist: "#a8dcb0",
  }),
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.9,
  danger: { color: 0x9c3a5c, most: 0.34 },
  painted: { sky: skyUrl, far: farUrl, mid: midUrl, near: nearUrl },
  detail: paintGraveSoil,
  ledge: spineBough,
  live: drawOrchardLayer,
  ambient: drawWisps,
  weather: drawPetals,
};
