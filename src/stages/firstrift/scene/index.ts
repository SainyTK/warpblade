import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";
import { oathField } from "./ground";
import { drawAsh, drawFieldLight, drawRiftDepth } from "./life";

export const firstriftScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#060c1e", "#0a1430", "#122250", "#1f3f7c", "#3a68b0", "#7fb4e8"],
    floor: { lip: "#f4faff", edge: "#b4c8e0", top: "#7288a8", stone: "#33425e", mortar: "#141c30" },
    growth: { moss: "#8ea6c8", tip: "#bfe6ff", vine: "#5c7298" },
    light: "#9fd8ff",
    mist: "#c8dcf4",
  }),
  stars: 0,
  windows: 0,
  braziers: 0,
  skyTravel: 80,
  mist: 0.5,
  danger: { color: 0x5a3a9a, most: 0.24 },
  ground: oathField,
  live: drawRiftDepth,
  ambient: drawFieldLight,
  weather: drawAsh,
  painted: { sky: skyUrl, far: farUrl, mid: midUrl, near: nearUrl },
};
