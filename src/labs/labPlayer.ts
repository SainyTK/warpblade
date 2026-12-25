import type { SpriteView, VfxCue } from "../types/stageView";
import { RAMPS } from "../vfx";
import type { StageView } from "../view";
import { LAB } from "./constants";
import { emptyOverlay, type LabFrame } from "./labFrame";
import type { Demo, DemoOptions } from "./types";

export interface PlayerSettings {
  face: number;
  ramp: keyof typeof RAMPS;
  speed: number;
  overlay: boolean;
  loop: boolean;
}

export interface LabPlayer {
  settings: PlayerSettings;
  play(demo: Demo): void;
  step(dt: number, extra?: readonly VfxCue[]): void;
  readonly demo: Demo | null;
}

export function labPlayer(view: StageView, frame: LabFrame): LabPlayer {
  const settings: PlayerSettings = { face: LAB.face, ramp: "crystal", speed: 1, overlay: true, loop: true };
  const blank = emptyOverlay();
  let demo: Demo | null = null;
  let clock = 0;
  let fire = false;
  const options = (): DemoOptions => ({ x: LAB.heroX, y: LAB.chestY, face: settings.face, ramp: RAMPS[settings.ramp] });
  return {
    settings,
    get demo() {
      return demo;
    },
    play(next) {
      demo = next;
      clock = 0;
      fire = true;
      view.reset();
    },
    step(dt, extra = []) {
      const scaled = dt * settings.speed;
      let cues: VfxCue[] = [...extra];
      let sprites: SpriteView[] = [];
      if (demo) {
        clock += scaled;
        if (settings.loop && clock >= demo.period) {
          clock = 0;
          fire = true;
        }
        if (fire) {
          cues = cues.concat(demo.cues(options()));
          fire = false;
        }
        const t = Math.min(1, clock / demo.period);
        sprites = demo.sprites?.(options(), t) ?? [];
        cues = cues.concat(demo.stream?.(options(), t) ?? []);
      }
      view.draw({
        base: frame.base,
        overlay: settings.overlay ? frame.overlay : blank,
        cameraX: LAB.cameraX,
        shakeX: 0,
        shakeY: 0,
        sprites,
        cues,
        dt: scaled,
      });
    },
  };
}
