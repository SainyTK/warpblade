import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";

export const sunkenScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#06162c", "#0a2440", "#0e3654", "#144a66", "#1c6074", "#2a7c84"],
    floor: { lip: "#d8f0e8", edge: "#8cc4bc", top: "#3f7f84", stone: "#28545f", mortar: "#14303c" },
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
};
