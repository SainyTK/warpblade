import { SKY_FLASH, SKY_FLASH_LIGHT } from "../constants/effectLook";
import {
  clearLight,
  composite,
  compositeSplit,
  holdBase,
  holdWorld,
  setCameraX,
  setShake,
  setViewX,
} from "../engine/frame";
import { type CrystalView, crystalView, drawStageHazardBack, drawStageHazardFront } from "../game/adventure";
import { drawBossArenaBack, drawBossArenaFront } from "../game/bossFight";
import { drawChests } from "../game/chests";
import { coop, eachHero } from "../game/coopHooks";
import { enemyBox } from "../game/enemies/enemy";
import { fxTell, isFoeFx } from "../game/foeFx";
import { fxRng, game, lights, particles } from "../game/state";
import { boxHit } from "../game/world";
import { settings } from "../store/settings";
import type { Effect } from "../types/effect";
import { drawAdventureTerrain } from "./adventureTerrain";
import { beginHeroLayer, drawFoeLayer, endHeroLayer } from "./calmLayer";
import { drawEnemies, drawPickups } from "./drawActors";
import { drawAmbientLight, drawMist, drawWeather, sceneFlash } from "./drawAmbience";
import { drawCallouts } from "./drawCallouts";
import { drawCoins } from "./drawCoins";
import { crystalBodyBox, drawCrystalThroughFoes, drawCrystalWard, drawSurgePrompt } from "./drawCrystal";
import { drawDefenseMarks, drawReviveCountdown } from "./drawDefenseMarks";
import { drawExecutePrompt, drawRedShots } from "./drawDuel";
import { drawNumbers } from "./drawNumbers";
import { drawShadows } from "./drawShadows";
import { drawShards } from "./drawShards";
import { drawForeground, drawWorld } from "./drawWorld";
import { drawXpOrbs } from "./drawXpOrbs";
import { scene } from "./scenery";

const SHAKE_FULL = 0.25;
const FLASH_STRENGTH = 70;

function crystalBehindFoes(crystal: CrystalView): boolean {
  const body = crystalBodyBox(crystal, game.t);
  return game.enemies.some((e) => e.hp > 0 && boxHit(enemyBox(e), body));
}

function flashNow(): number {
  const bolt = game.flash > 0 ? Math.min(1, game.flash / SKY_FLASH) * SKY_FLASH_LIGHT : 0;
  return Math.min(FLASH_STRENGTH, bolt + sceneFlash() * FLASH_STRENGTH);
}

/**
 * Draw the scene into `out`. Given an `overlay`, `out` gets only what lies under the heroes (everything up to the crystal
 * ward) and `overlay` what is drawn after it, transparent elsewhere, so the stage view can put sprites between them.
 */
export function renderScene(out: Uint8ClampedArray, stageX: number, overlay?: Uint8ClampedArray): void {
  const s = game.shake > 0 && settings.shake ? game.shake / SHAKE_FULL : 0;
  setShake(Math.round(fxRng.range(-game.amp, game.amp) * s), Math.round(fxRng.range(-game.amp, game.amp) * s));
  if (game.shake <= 0) game.amp = 0;
  setCameraX(0);
  const { def, k, arena } = scene();
  const cameraX = arena ? 0 : stageX;
  setViewX(cameraX);
  clearLight();
  drawWorld(cameraX, game.t);
  drawAmbientLight();
  setCameraX(cameraX);
  if (!arena) {
    drawAdventureTerrain(cameraX, game.t, def, k);
    drawStageHazardBack(cameraX, game.t);
    drawBossArenaBack();
  }
  const room = coop();
  const foeFx = game.fx.filter(isFoeFx);
  const heroFx = foeFx.length ? game.fx.filter((f) => !isFoeFx(f)) : game.fx;
  const goldFx = foeFx.filter((f) => fxTell(f) === "gold");
  const redFx = foeFx.filter((f) => fxTell(f) === "red");
  const drawFx = (list: readonly Effect[], back: boolean) => {
    for (const f of list) {
      room?.owner(f);
      if (back) f.drawBack?.();
      else f.draw();
    }
  };
  drawFx(heroFx, true);
  particles.draw("back");
  if (goldFx.length) drawFoeLayer(() => drawFx(goldFx, true));
  if (redFx.length) drawFoeLayer(() => drawRedShots(() => drawFx(redFx, true)));
  drawChests();
  drawShadows();
  if (overlay) holdWorld();
  drawEnemies();
  const crystal = arena ? null : crystalView();
  if (crystal && crystalBehindFoes(crystal)) drawCrystalThroughFoes(crystal, game.t);
  room?.drawUnderlay();
  beginHeroLayer();
  drawFx(heroFx, false);
  particles.draw("front");
  lights.draw();
  endHeroLayer();
  if (crystal) drawCrystalWard(crystal, game.t);
  if (overlay) holdBase();
  drawPickups();
  drawCoins();
  drawXpOrbs();
  drawShards();
  if (!arena) drawStageHazardFront(cameraX, game.t);
  setCameraX(0);
  drawWeather();
  drawMist();
  drawForeground(cameraX);
  setCameraX(cameraX);
  if (!arena) drawBossArenaFront();
  drawNumbers();
  if (goldFx.length) drawFoeLayer(() => drawFx(goldFx, false));
  if (redFx.length) drawFoeLayer(() => drawRedShots(() => drawFx(redFx, false)));
  drawCallouts();
  drawExecutePrompt();
  if (crystal) drawSurgePrompt(crystal, game.t);
  if (!arena) eachHero(drawReviveCountdown);
  room?.drawOverlay();
  setCameraX(0);
  if (!arena) drawDefenseMarks(cameraX);
  if (overlay) compositeSplit(out, overlay, flashNow());
  else composite(out, flashNow());
}
