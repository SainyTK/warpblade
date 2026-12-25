import { addObject, formRamp, strike } from "../../../combat";
import { fxRng } from "../../../game/state";
import { surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { BlowKind } from "../../../types/moves";
import { vfx } from "../../../vfx";

const FALL = 110;
const HALF = 11;
const REACH_UP = 90;

export interface Drop {
  power: number;
  breaks: number;
  kind: BlowKind;
  move: string;
  half?: number;
}

export interface Rain extends Drop {
  drops: number;
  every: number;
  at(): readonly [x: number, y: number];
  spread: number;
  landed?(x: number, y: number): void;
}

export function dropSword(x: number, y: number, drop: Drop): void {
  const floor = surfaceBelow(x, y);
  const half = drop.half ?? HALF;
  const ramp = formRamp();
  vfx({ kind: "line", x, y: floor - FALL, toX: x, toY: floor - 2, width: 4 + half * 0.2, ramp, life: 0.12 });
  vfx({ kind: "sparks", x, y: floor - 2, ramp, count: 5, angle: 90, spread: 70, speed: 150, gravity: 400, life: 0.2 });
  strike(
    [x - half, floor - REACH_UP, x + half, floor + 2],
    { power: drop.power, breaks: drop.breaks, push: 20, around: true, weight: "heavy" },
    { kind: drop.kind, move: drop.move, fromX: x },
  );
  sfx.swing(fxRng.range(1.1, 1.4));
}

export function rain(r: Rain): void {
  let left = 0;
  let fallen = 0;
  addObject({
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      left = r.every;
      const [cx, cy] = r.at();
      const x = cx + fxRng.range(-r.spread, r.spread);
      dropSword(x, cy, r);
      r.landed?.(x, surfaceBelow(x, cy));
      fallen++;
      return fallen < r.drops;
    },
  });
}
