import type { VfxBook, VfxCue } from "../types/stageView";
import { RAMPS } from "../vfx";
import { LAB, STRESS } from "./constants";
import type { LabPlayer } from "./labPlayer";
import type { StressResult } from "./types";

const BOOKS: readonly VfxBook[] = ["crescent", "burst", "burstHeavy", "spin", "smoke", "flame", "shards", "pillar"];
const RAMP_LIST = Object.values(RAMPS);
const STEP = 1 / 60;

function randomCue(): VfxCue {
  const x = LAB.cameraX + 20 + Math.random() * 280;
  const y = 40 + Math.random() * 110;
  const ramp = RAMP_LIST[Math.floor(Math.random() * RAMP_LIST.length)];
  const face = Math.random() < 0.5 ? -1 : 1;
  const pick = Math.random();
  if (pick < 0.45) {
    return {
      kind: "arc",
      x,
      y,
      ramp,
      face,
      radius: 22 + Math.random() * 18,
      from: 120,
      to: -60,
      width: 8 + Math.random() * 8,
      life: STRESS.life,
    };
  }
  if (pick < 0.85) {
    const book = BOOKS[Math.floor(Math.random() * BOOKS.length)];
    return { kind: "book", book, x, y, ramp, face, size: 40 + Math.random() * 30, life: STRESS.life };
  }
  return { kind: "ring", x, y, ramp, radius: 30, bend: 1, life: STRESS.life };
}

function syncGpu(canvas: HTMLCanvasElement): void {
  const gl = canvas.getContext("webgl2");
  gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
}

export function stressTest(player: LabPlayer, canvas: HTMLCanvasElement, effects: number): StressResult {
  const times: number[] = [];
  const perFrame = (effects * STEP) / STRESS.life;
  let owed = 0;
  player.settings.loop = false;
  for (let f = 0; f < STRESS.frames + STRESS.warmup; f++) {
    owed += perFrame;
    const cues: VfxCue[] = [];
    while (owed >= 1) {
      cues.push(randomCue());
      owed--;
    }
    if (f % 10 === 0) {
      cues.push({
        kind: "sparks",
        x: LAB.heroX,
        y: LAB.chestY,
        ramp: RAMPS.gold,
        count: 40,
        spread: 360,
        speed: 200,
        gravity: 200,
      });
    }
    syncGpu(canvas);
    const start = performance.now();
    player.step(STEP, cues);
    syncGpu(canvas);
    if (f >= STRESS.warmup) {
      times.push(performance.now() - start);
    }
  }
  player.settings.loop = true;
  times.sort((a, b) => a - b);
  const mean = times.reduce((s, t) => s + t, 0) / times.length;
  return { effects, mean, p95: times[Math.floor(times.length * 0.95)] };
}
