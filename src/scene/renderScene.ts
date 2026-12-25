import { SKY_FLASH, SKY_FLASH_LIGHT } from "../constants/effectLook";
import { drawDrillOver, drawDrillOverEffects } from "../drill";
import { beginFrame, composite, setCameraX, setShake, setViewX } from "../engine/frame";
import { type CrystalView, crystalView, drawStageHazardBack, drawStageHazardFront } from "../game/adventure";
import { drawBossArenaBack, drawBossArenaFront } from "../game/bossFight";
import { drawChests } from "../game/build/chests";
import { coop, eachHero } from "../game/coopHooks";
import { enemyBox } from "../game/enemies/enemy";
import { isFoeFx } from "../game/foeFx";
import { shownKit } from "../game/hero/kits";
import { drawSkills, drawSkillsBack } from "../game/skills/runtime";
import { fxRng, game, hero, lights, particles } from "../game/state";
import { boxHit } from "../game/world";
import { settings } from "../store/settings";
import type { Effect } from "../types/effect";
import { adventureBackdrop } from "./adventureBackdrop";
import { drawAdventureTerrain } from "./adventureTerrain";
import { beginHeroLayer, drawFoeLayer, endHeroLayer } from "./calmLayer";
import { drawEnemies, drawHeroLayer, drawPickups } from "./drawActors";
import { drawAmbientLight, drawMist, drawWeather, sceneFlash } from "./drawAmbience";
import { drawCallouts } from "./drawCallouts";
import { drawCoins } from "./drawCoins";
import { crystalBodyBox, drawCrystalThroughFoes, drawCrystalWard, drawSurgePrompt } from "./drawCrystal";
import { drawDefenseMarks, drawReviveCountdown } from "./drawDefenseMarks";
import { drawNumbers } from "./drawNumbers";
import { drawReels } from "./drawReels";
import { drawShadows } from "./drawShadows";
import { drawShards } from "./drawShards";
import { drawXpOrbs } from "./drawXpOrbs";
import { paletteAt } from "./eras/sceneDef";
import { scene, sceneBackground } from "./scenery";

const SHAKE_FULL = 0.25;
const FLASH_STRENGTH = 70;

function crystalBehindFoes(crystal: CrystalView): boolean {
  const body = crystalBodyBox(crystal, game.t);
  return game.enemies.some((e) => e.hp > 0 && boxHit(enemyBox(e), body));
}

export function renderScene(out: Uint8ClampedArray, stageX: number): void {
  const s = game.shake > 0 && settings.shake ? game.shake / SHAKE_FULL : 0;
  setShake(Math.round(fxRng.range(-game.amp, game.amp) * s), Math.round(fxRng.range(-game.amp, game.amp) * s));
  if (game.shake <= 0) game.amp = 0;
  setCameraX(0);
  const { def, k, arena } = scene();
  const cameraX = arena ? 0 : stageX;
  setViewX(cameraX);
  const palette = paletteAt(def, k);
  const background = sceneBackground();
  beginFrame(arena ? background : adventureBackdrop(background, cameraX, palette));
  drawAmbientLight();
  setCameraX(cameraX);
  if (!arena) {
    drawAdventureTerrain(cameraX, game.t, palette);
    drawStageHazardBack(cameraX, game.t);
    drawBossArenaBack();
  }
  const room = coop();
  const foeFx = game.fx.filter(isFoeFx);
  const heroFx = foeFx.length ? game.fx.filter((f) => !isFoeFx(f)) : game.fx;
  const drawFx = (list: readonly Effect[], back: boolean) => {
    for (const f of list) {
      room?.owner(f);
      if (back) f.drawBack?.();
      else f.draw();
    }
  };
  drawFx(heroFx, true);
  particles.draw("back");
  drawSkillsBack();
  if (foeFx.length) drawFoeLayer(() => drawFx(foeFx, true));
  drawChests();
  drawShadows();
  eachHero(() => shownKit().drawFloor?.());
  drawEnemies();
  const crystal = arena ? null : crystalView();
  if (crystal && crystalBehindFoes(crystal)) drawCrystalThroughFoes(crystal, game.t);
  room?.drawUnderlay();
  eachHero(drawHeroLayer);
  beginHeroLayer();
  drawFx(heroFx, false);
  drawSkills();
  particles.draw("front");
  lights.draw();
  endHeroLayer();
  drawReels();
  if (crystal) drawCrystalWard(crystal, game.t);
  eachHero(() => hero.sword?.draw());
  drawPickups();
  drawCoins();
  drawXpOrbs();
  drawShards();
  if (!arena) drawStageHazardFront(cameraX, game.t);
  setCameraX(0);
  drawWeather();
  drawMist();
  setCameraX(cameraX);
  if (!arena) drawBossArenaFront();
  drawDrillOverEffects();
  drawNumbers();
  if (foeFx.length) drawFoeLayer(() => drawFx(foeFx, false));
  drawCallouts();
  if (crystal) drawSurgePrompt(crystal, game.t);
  if (!arena) eachHero(drawReviveCountdown);
  drawDrillOver(cameraX);
  eachHero(() => shownKit().drawOver?.());
  room?.drawOverlay();
  setCameraX(0);
  if (!arena) drawDefenseMarks(cameraX);
  const bolt = game.flash > 0 ? Math.min(1, game.flash / SKY_FLASH) * SKY_FLASH_LIGHT : 0;
  composite(out, Math.min(FLASH_STRENGTH, bolt + sceneFlash() * FLASH_STRENGTH));
}
