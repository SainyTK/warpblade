import type { FarStageId, StageDef } from "../types/campaign";
import { crater } from "./crater";
import { dunes } from "./dunes";
import { firstrift } from "./firstrift";
import { hive } from "./hive";
import { lantern } from "./lantern";
import { meridian } from "./meridian";
import { mirrormere } from "./mirrormere";
import { orchard } from "./orchard";
import { sunken } from "./sunken";
import { theatre } from "./theatre";

export const FAR_STAGES: Readonly<Record<FarStageId, StageDef>> = {
  sunken,
  lantern,
  dunes,
  orchard,
  meridian,
  theatre,
  crater,
  mirrormere,
  hive,
  firstrift,
};
