import type { Enemy } from "../../../types/enemy";

export interface KnightMemory {
  rearing: boolean;
  calmUntil: number;
}

const memories = new WeakMap<Enemy, KnightMemory>();

export function knightMemory(e: Enemy): KnightMemory {
  const known = memories.get(e);
  if (known) return known;
  const fresh: KnightMemory = { rearing: false, calmUntil: 0 };
  memories.set(e, fresh);
  return fresh;
}
