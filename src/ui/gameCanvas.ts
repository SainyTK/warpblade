import { heroViews } from "../combat";
import { FH, FN, FW, MAX_FRAME } from "../constants/stage";
import { shakeOffset } from "../engine/frame";
import { eachHero } from "../game/coopHooks";
import { character, game } from "../game/state";
import { renderScene } from "../scene/renderScene";
import { scene } from "../scene/scenery";
import { masterDye } from "../store/mastery";
import type { SpriteView, VfxCue } from "../types/stageView";
import { formsOf, sheetId } from "../utils/forms";
import { clamp } from "../utils/math";
import { takeVfx } from "../vfx";
import { createStageView } from "../view";
import { followScene } from "./backdropView";
import { byId } from "./dom";

/** The canvas the game is drawn on, at the frame size; CSS scales it to the screen. */
export const gameCanvas = byId<HTMLCanvasElement>("game");
gameCanvas.width = FW;
gameCanvas.height = FH;
const view = createStageView(gameCanvas);

const base = new Uint8ClampedArray(FN * 4);
const overlay = new Uint8ClampedArray(FN * 4);
const NO_SPRITES: readonly SpriteView[] = [];
const NO_CUES: readonly VfxCue[] = [];

const scratch = document.createElement("canvas");
scratch.width = FW;
scratch.height = FH;
const scratchCtx = scratch.getContext("2d", { willReadFrequently: true });
if (!scratchCtx) {
  throw new Error("This browser cannot draw to a 2D canvas.");
}

let paintedAt = 0;

/** seconds of play since the last picture: hit-stop counts, menus do not, so effects run and rest with the fight */
function playedSince(): number {
  const dt = clamp(game.clock - paintedAt, 0, MAX_FRAME * 2);
  paintedAt = game.clock;
  return dt;
}

/** every sprite of every hero in play; a hero's three classes load as soon as it is seen */
function heroSprites(): SpriteView[] {
  const sprites: SpriteView[] = [];
  eachHero(() => {
    for (const form of formsOf(character)) {
      void view.loadSheet(sheetId(character, form.id), masterDye(character.id, form.id));
    }
    sprites.push(...heroViews());
  });
  return sprites;
}

function showStill(): void {
  overlay.fill(0);
  view.draw({ base, overlay, cameraX: 0, shakeX: 0, shakeY: 0, sprites: NO_SPRITES, cues: NO_CUES, dt: 0 });
}

function drawView(cameraX: number, cues: readonly VfxCue[], dt: number): void {
  renderScene(base, cameraX, overlay);
  const [shakeX, shakeY] = shakeOffset();
  view.draw({
    base,
    overlay,
    cameraX: scene().arena ? 0 : cameraX,
    shakeX,
    shakeY,
    sprites: heroSprites(),
    cues,
    dt,
  });
}

/** draw the scene as it stands now */
export function paintScene(cameraX: number): void {
  drawView(cameraX, takeVfx(), playedSince());
  followScene();
}

/**
 * the scene as another player's camera sees it, with every hero and effect where the last picture left them. The canvas
 * holds it until the next `paintScene`, so copy it at once.
 */
export function paintFor(cameraX: number): HTMLCanvasElement {
  drawView(cameraX, NO_CUES, 0);
  return gameCanvas;
}

/** cover the whole canvas in one colour */
export function paintFill(color: string): void {
  if (!scratchCtx) {
    return;
  }
  scratchCtx.fillStyle = color;
  scratchCtx.fillRect(0, 0, FW, FH);
  base.set(scratchCtx.getImageData(0, 0, FW, FH).data);
  showStill();
}

/** draw a picture from elsewhere, such as a co-op host's stream, over the whole canvas without smoothing */
export function paintImage(source: CanvasImageSource): void {
  if (!scratchCtx) {
    return;
  }
  scratchCtx.imageSmoothingEnabled = false;
  scratchCtx.drawImage(source, 0, 0, FW, FH);
  base.set(scratchCtx.getImageData(0, 0, FW, FH).data);
  showStill();
}
