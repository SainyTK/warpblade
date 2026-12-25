import { GROUND, W } from "../constants/stage";
import { glow, hairline, place, px } from "../engine/frame";
import { crystalView, stagePlatforms } from "../game/adventure";
import { hex, mix } from "../utils/color";
import { drawCrystal } from "./drawCrystal";
import { paletteAt, type SceneDef, type ScenePalette } from "./eras/sceneDef";
import { drawLedge } from "./ledge";

const HOME = { reach: 48, stud: 8, light: hex("#7fe4ff"), glow: 0.1 } as const;
const LEDGE_REACH = 12;

function drawHomeGround(x: number, P: ScenePalette): void {
  place();
  const lip = mix(P.groundLip, HOME.light, 0.6);
  const fade = (u: number): number => Math.min(1, (0.5 - Math.abs(u - 0.5)) * 5);
  for (const row of [0, 0.5]) hairline(x - HOME.reach, GROUND + row, x + HOME.reach, GROUND + row, lip, fade);
  for (let at = HOME.stud - HOME.reach; at < HOME.reach; at += HOME.stud) px(x + at, GROUND + 2, lip);
  glow(x, GROUND + 3, HOME.reach, HOME.light, HOME.glow);
}

export function drawAdventureTerrain(cameraX: number, t: number, def: SceneDef, k: number): void {
  const visible = (x0: number, x1: number, reach: number): boolean =>
    x1 >= cameraX - reach && x0 <= cameraX + W + reach;
  for (const p of stagePlatforms()) if (visible(p.x0, p.x1, LEDGE_REACH)) drawLedge(p, def, k);
  const crystal = crystalView();
  if (!crystal || !visible(crystal.x, crystal.x, HOME.reach)) return;
  const palette = paletteAt(def, k);
  drawHomeGround(crystal.x, palette);
  drawCrystal(crystal, t, palette);
}
