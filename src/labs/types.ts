import type { SpriteView, VfxCue, VfxRamp } from "../types/stageView";

export interface DemoOptions {
  x: number;
  y: number;
  face: number;
  ramp: VfxRamp;
}

export interface Demo {
  group: string;
  name: string;
  period: number;
  cues(o: DemoOptions): VfxCue[];
  stream?(o: DemoOptions, t: number): VfxCue[];
  sprites?(o: DemoOptions, t: number): SpriteView[];
}

export interface StressResult {
  effects: number;
  mean: number;
  p95: number;
}
