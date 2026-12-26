import type { SceneDef } from "../../../scene/eras/sceneDef";
import { paintedPalette } from "../../../scene/paintedPalette";
import { hex } from "../../../utils/color";
import farUrl from "./art/far.webp?url";
import midUrl from "./art/mid.webp?url";
import nearUrl from "./art/near.webp?url";
import skyUrl from "./art/sky.webp?url";
import { floatingRock } from "./ledge";
import { drawCraterLife, drawStarDust } from "./life";
import { meteorRock } from "./rock";

export const craterScene: SceneDef = {
  palette: paintedPalette({
    sky: ["#0c0820", "#160e34", "#22164c", "#342064", "#4a2c7c", "#643c90"],
    floor: { lip: "#d8c8ff", edge: "#8a74c0", top: "#524078", stone: "#33264f", mortar: "#150e28" },
    growth: { moss: "#5a3c9c", tip: "#a884f0", vine: "#3a2c6c" },
    light: "#b090ff",
    mist: "#7c64b8",
  }),
  stars: 0,
  windows: 0,
  braziers: 0,
  skyTravel: 250,
  mist: 0.35,
  danger: { color: hex("#b04030"), most: 0.35 },
  ground: meteorRock,
  ledge: floatingRock,
  painted: { sky: skyUrl, far: farUrl, mid: midUrl, near: nearUrl },
  live: drawCraterLife,
  weather: drawStarDust,
};
