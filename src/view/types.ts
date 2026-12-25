import type { MasterDye } from "../types/masterDye";
import type { SpriteView, VfxCue } from "../types/stageView";

export interface StageFrame {
  base: Uint8ClampedArray;
  overlay: Uint8ClampedArray;
  cameraX: number;
  shakeX: number;
  shakeY: number;
  sprites: readonly SpriteView[];
  cues: readonly VfxCue[];
  dt: number;
}

export interface StageView {
  draw(frame: StageFrame): void;
  loadSheet(id: string, dye?: MasterDye | null): Promise<void>;
  sheetReady(id: string): boolean;
  readonly canvas: HTMLCanvasElement;
  reset(): void;
}

export interface Placement {
  cameraX: number;
  shakeX: number;
  shakeY: number;
}
