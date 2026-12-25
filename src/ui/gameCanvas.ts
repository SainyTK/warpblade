import { FH, FN, FW, MAX_FRAME } from "../constants/stage";
import { heroViews } from "../combat";
import { shakeOffset } from "../engine/frame";
import { renderScene } from "../scene/renderScene";
import { eachHero } from "../game/coopHooks";
import { character } from "../game/state";
import { scene } from "../scene/scenery";
import type { SpriteView, VfxCue } from "../types/stageView";
import { formsOf, sheetId } from "../utils/forms";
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
const full = new Uint8ClampedArray(FN * 4);
const overlay = new Uint8ClampedArray(FN * 4);
const base32 = new Uint32Array(base.buffer);
const full32 = new Uint32Array(full.buffer);
const overlay32 = new Uint32Array(overlay.buffer);
const NO_SPRITES: readonly SpriteView[] = [];
const NO_CUES: readonly VfxCue[] = [];

const scratch = document.createElement("canvas");
scratch.width = FW;
scratch.height = FH;
const scratchCtx = scratch.getContext("2d", { willReadFrequently: true });
if (!scratchCtx) {
  throw new Error("This browser cannot draw to a 2D canvas.");
}

let lastPaint = 0;

function realDt(): number {
  const now = performance.now();
  const dt = lastPaint ? Math.min(MAX_FRAME, (now - lastPaint) / 1000) : 0;
  lastPaint = now;
  return dt;
}

function splitOverlay(): void {
  for (let i = 0; i < FN; i++) {
    overlay32[i] = full32[i] === base32[i] ? 0 : full32[i];
  }
}

/** every sprite of every hero in play; a hero's three classes load as soon as it is seen */
function heroSprites(): SpriteView[] {
  const sprites: SpriteView[] = [];
  eachHero(() => {
    for (const form of formsOf(character)) {
      void view.loadSheet(sheetId(character, form.id));
    }
    sprites.push(...heroViews());
  });
  return sprites;
}

function showStill(): void {
  overlay.fill(0);
  lastPaint = 0;
  view.draw({ base, overlay, cameraX: 0, shakeX: 0, shakeY: 0, sprites: NO_SPRITES, cues: NO_CUES, dt: 0 });
}

/** draw the scene as it stands now */
export function paintScene(cameraX: number): void {
  renderScene(full, cameraX, base);
  followScene();
  splitOverlay();
  const [shakeX, shakeY] = shakeOffset();
  view.draw({
    base,
    overlay,
    cameraX: scene().arena ? 0 : cameraX,
    shakeX,
    shakeY,
    sprites: heroSprites(),
    cues: takeVfx(),
    dt: realDt(),
  });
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
