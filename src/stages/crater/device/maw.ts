import type { Enemy } from "../../../types/enemy";
import type { Point } from "../../../types/world";

export const FED = { most: 3 } as const;

interface Maw {
  foe: Enemy;
  at(): Point;
}

let maw: Maw | null = null;
let fed = 0;

export const openMaw = (): Maw | null => maw;

export function openMouth(foe: Enemy, at: () => Point): void {
  maw = { foe, at };
}

export function closeMouth(): void {
  maw = null;
}

export function resetMaw(): void {
  maw = null;
  fed = 0;
}

export function feed(): void {
  fed = Math.min(FED.most, fed + 1);
}

export function spendFed(): number {
  const had = fed;
  fed = 0;
  return had;
}
