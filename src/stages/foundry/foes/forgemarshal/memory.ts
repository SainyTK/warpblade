import type { Enemy } from "../../../../types/enemy";

export type AnvilLanding = "none" | "hero" | "crystal";

export interface MarshalMemory {
  wind: number;
  chain: number;
  bashed: boolean;
  bashCd: number;
  stuckAt: number;
  stuckFor: number;
  landed: AnvilLanding;
  answered: boolean;
  rearing: boolean;
  calmUntil: number;
  struck: Set<number>;
}

const memories = new WeakMap<Enemy, MarshalMemory>();

export function marshalMemory(e: Enemy): MarshalMemory {
  const known = memories.get(e);
  if (known) return known;
  const fresh: MarshalMemory = {
    wind: 0,
    chain: 0,
    bashed: false,
    bashCd: 0,
    stuckAt: 0,
    stuckFor: 0,
    landed: "none",
    answered: false,
    rearing: false,
    calmUntil: 0,
    struck: new Set(),
  };
  memories.set(e, fresh);
  return fresh;
}
