import type { Enemy } from "../../../../types/enemy";

export interface TuskMemory {
  hookCd: number;
  hooked: boolean;
  chain: number;
  backing: boolean;
  rearing: boolean;
  calmUntil: number;
  aimed: boolean;
  edge: boolean;
  tangledAt: number;
  /** when a stagger caught it mid-skid, as first drawn; null until then */
  snaredAt: number | null;
  struck: Set<number>;
  cleared: Set<number>;
  trampled: Set<Enemy>;
}

const memories = new WeakMap<Enemy, TuskMemory>();

export function tuskMemory(e: Enemy): TuskMemory {
  const known = memories.get(e);
  if (known) return known;
  const fresh: TuskMemory = {
    hookCd: 0,
    hooked: false,
    chain: 0,
    backing: false,
    rearing: false,
    calmUntil: 0,
    aimed: false,
    edge: false,
    tangledAt: 0,
    snaredAt: null,
    struck: new Set(),
    cleared: new Set(),
    trampled: new Set(),
  };
  memories.set(e, fresh);
  return fresh;
}
