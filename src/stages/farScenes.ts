import type { SceneDef } from "../scene/eras/sceneDef";
import type { FarStageId } from "../types/campaign";
import { craterScene } from "./crater/scene";
import { dunesScene } from "./dunes/scene";
import { firstriftScene } from "./firstrift/scene";
import { hiveScene } from "./hive/scene";
import { lanternScene } from "./lantern/scene";
import { meridianScene } from "./meridian/scene";
import { mirrormereScene } from "./mirrormere/scene";
import { orchardScene } from "./orchard/scene";
import { sunkenScene } from "./sunken/scene";
import { theatreScene } from "./theatre/scene";

export const FAR_SCENES: Readonly<Record<FarStageId, SceneDef>> = {
  sunken: sunkenScene,
  lantern: lanternScene,
  dunes: dunesScene,
  orchard: orchardScene,
  meridian: meridianScene,
  theatre: theatreScene,
  crater: craterScene,
  mirrormere: mirrormereScene,
  hive: hiveScene,
  firstrift: firstriftScene,
};
