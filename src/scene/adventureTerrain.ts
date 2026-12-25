import { W } from "../constants/stage";
import { crystalView, stagePlatforms } from "../game/adventure";
import { drawCrystal } from "./drawCrystal";
import type { SceneDef } from "./eras/sceneDef";
import { paletteAt } from "./eras/sceneDef";
import { drawLedge } from "./ledge";

const CRYSTAL_REACH = 40;
const LEDGE_REACH = 12;

export function drawAdventureTerrain(cameraX: number, t: number, def: SceneDef, k: number): void {
  const visible = (x0: number, x1: number, reach: number): boolean =>
    x1 >= cameraX - reach && x0 <= cameraX + W + reach;
  for (const p of stagePlatforms()) if (visible(p.x0, p.x1, LEDGE_REACH)) drawLedge(p, def, k);
  const crystal = crystalView();
  if (crystal && visible(crystal.x, crystal.x, CRYSTAL_REACH)) drawCrystal(crystal, t, paletteAt(def, k));
}
