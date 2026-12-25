import { MAX_LEVEL, PICK_SCHEDULE } from "../constants/growth";
import type { PickKind } from "../types/build";

export function picksBetween(from: number, to: number): PickKind[] {
  const picks: PickKind[] = [];
  for (let level = from + 1; level <= Math.min(to, MAX_LEVEL); level++) {
    const kind = PICK_SCHEDULE[level];
    if (kind) {
      picks.push(kind);
    }
  }
  return picks;
}
