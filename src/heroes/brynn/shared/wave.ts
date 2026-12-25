import { addObject, formRamp, strike } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { surfaceBelow } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { HitSpec } from "../../../types/moves";
import { vfx } from "../../../vfx";

type StrikeOptions = Parameters<typeof strike>[2];

const SPEED = 430;
const HALF = 10;
const HEIGHT = 30;
const SPIKE_EVERY = 15;
const STEP_UP = 6;
const EDGE = 8;

export interface WaveSpec {
  x: number;
  y: number;
  face: number;
  reach: number;
  blow: Omit<HitSpec, "at" | "box">;
  options: StrikeOptions;
  /** how tall the stone spikes it throws up are */
  size: number;
  /** every step, where its front is */
  passes?(x: number, y: number): void;
  /** where it ran out */
  ended?(x: number, y: number): void;
}

function offFloor(x: number, y: number): boolean {
  const { left, right } = stageBounds();
  return x <= left + EDGE || x >= right - EDGE || Math.abs(surfaceBelow(x, y - STEP_UP) - y) > STEP_UP;
}

/** a wave of breaking stone that runs along the floor and strikes every foe standing in its way once */
export function sendWave(wave: WaveSpec): void {
  const struck = new Set<Enemy>();
  let x = wave.x;
  let gone = 0;
  let spiked = 0;
  addObject({
    tag: "wave",
    step(dt) {
      const travel = Math.min(SPEED * dt, wave.reach - gone);
      x += wave.face * travel;
      gone += travel;
      const hits = strike([x - HALF, wave.y - HEIGHT, x + HALF, wave.y], wave.blow, {
        ...wave.options,
        but: struck,
        fromX: x - wave.face * HALF,
      });
      for (const { foe } of hits) {
        struck.add(foe);
      }
      wave.passes?.(x, wave.y);
      if (gone - spiked >= SPIKE_EVERY) {
        spiked = gone;
        const grow = 0.7 + (0.5 * gone) / wave.reach;
        vfx({ kind: "book", book: "pillar", x, y: wave.y - 6, ramp: formRamp(), size: wave.size * grow, life: 0.24 });
      }
      const over = gone >= wave.reach || offFloor(x, wave.y);
      if (over) {
        wave.ended?.(x, wave.y);
      }
      return !over;
    },
  });
}
