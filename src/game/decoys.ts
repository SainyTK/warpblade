import type { Enemy } from "../types/enemy";
import { hero } from "./state";

/** something foes take for the hero: while a foe is fooled it walks to, turns to and strikes the decoy */
export interface Decoy {
  x: number;
  y: number;
  /** foes this near to it are fooled */
  reach: number;
  struck(damage: number, foe: Enemy | null): void;
}

let decoys: Decoy[] = [];
let fooledBy: Decoy | null = null;

export function addDecoy(decoy: Decoy): void {
  decoys = [...decoys, decoy];
}

export function removeDecoy(decoy: Decoy): void {
  decoys = decoys.filter((d) => d !== decoy);
}

export function clearDecoys(): void {
  decoys = [];
}

/** the decoy that fools a foe now; the lord of a stage is never fooled */
export function decoyFor(e: Enemy): Decoy | null {
  if (e.rank === "boss") {
    return null;
  }
  let best: Decoy | null = null;
  for (const d of decoys) {
    const gap = Math.abs(d.x - e.x);
    if (gap <= d.reach && (!best || gap < Math.abs(best.x - e.x))) {
      best = d;
    }
  }
  return best;
}

export const isFooled = (): boolean => fooledBy !== null;

/** run a foe with the decoy standing in the hero's place */
export function actAtDecoy(decoy: Decoy, act: () => void): void {
  const saved = { ...hero };
  Object.assign(hero, {
    x: decoy.x,
    y: decoy.y,
    vx: 0,
    vy: 0,
    ground: true,
    inv: 0,
    slip: 0,
    run: null,
    state: "idle",
  });
  fooledBy = decoy;
  try {
    act();
  } finally {
    fooledBy = null;
    Object.assign(hero, saved);
  }
}

/** true when the blow about to land falls on a decoy */
export function strikeDecoy(damage: number, foe: Enemy | null): boolean {
  if (!fooledBy) {
    return false;
  }
  fooledBy.struck(damage, foe);
  return true;
}
