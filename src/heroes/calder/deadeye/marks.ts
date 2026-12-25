import { own, tech } from "../../../combat";
import { enemyBox } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";

interface Mark {
  n: number;
  left: number;
}

export interface MarkState {
  marks: Map<Enemy, Mark>;
}

export const FULL_MARKS = 3;
const SECONDS = 6;
const LONG = 2;
const SLOW = 0.3;
const GAP = 5;
const ABOVE = 6;

export const freshMarks = (): MarkState => ({ marks: new Map() });

const marks = (): Map<Enemy, Mark> => own<MarkState>().marks;

export const marksOn = (e: Enemy): number => marks().get(e)?.n ?? 0;

export const markedFoes = (): Enemy[] => [...marks().keys()].filter((e) => e.hp > 0);

export function markFoe(e: Enemy, count = 1): void {
  if (e.hp <= 0) {
    return;
  }
  marks().set(e, { n: Math.min(FULL_MARKS, marksOn(e) + count), left: SECONDS * (tech("ca_de_mark") > 0 ? LONG : 1) });
}

export function takeMarks(e: Enemy): number {
  const n = marksOn(e);
  marks().delete(e);
  return n;
}

export function tickMarks(dt: number): void {
  for (const [e, mark] of marks()) {
    mark.left -= dt;
    if (e.hp <= 0 || mark.left <= 0 || !game.enemies.includes(e)) {
      marks().delete(e);
    } else if (mark.n >= FULL_MARKS && tech("ca_de_mark") > 1) {
      e.chill = Math.max(e.chill, SLOW);
    }
  }
}

export function markViews(): SpriteView[] {
  return markedFoes().flatMap((e) => {
    const [left, top, right] = enemyBox(e);
    const n = marksOn(e);
    const middle = (left + right) / 2;
    return Array.from(
      { length: n },
      (_, i): SpriteView => ({
        sheet: "calder/deadeye",
        frame: "mark",
        x: middle + (i - (n - 1) / 2) * GAP,
        y: top - ABOVE,
        face: 1,
        layer: "front",
      }),
    );
  });
}
