import type { Enemy } from "../../../../types/enemy";

export interface TuskMemory {
  hookCd: number;
  hooked: boolean;
  chain: number;
  edge: boolean;
  struck: Set<number>;
  trampled: Set<Enemy>;
}

const memories = new WeakMap<Enemy, TuskMemory>();

export function tuskMemory(e: Enemy): TuskMemory {
  const known = memories.get(e);
  if (known) return known;
  const fresh: TuskMemory = { hookCd: 0, hooked: false, chain: 0, edge: false, struck: new Set(), trampled: new Set() };
  memories.set(e, fresh);
  return fresh;
}
