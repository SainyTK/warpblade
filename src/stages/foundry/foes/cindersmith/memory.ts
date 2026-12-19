import type { Enemy } from "../../../../types/enemy";

export interface SmithMemory {
  answerable: boolean;
  caught: boolean;
  sputtered: boolean;
  hits: number;
  puffIn: number;
  heaved: boolean;
}

const memories = new WeakMap<Enemy, SmithMemory>();

export function smithMemory(e: Enemy): SmithMemory {
  const known = memories.get(e);
  if (known) return known;
  const fresh: SmithMemory = {
    answerable: false,
    caught: false,
    sputtered: false,
    hits: 0,
    puffIn: 0,
    heaved: false,
  };
  memories.set(e, fresh);
  return fresh;
}
