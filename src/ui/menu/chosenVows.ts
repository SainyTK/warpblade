import { MOST_VOWS } from "../../constants/vows";
import type { VowId } from "../../types/bond";

let chosen: readonly VowId[] = [];

export const chosenVows = (): readonly VowId[] => chosen;

export function toggleVow(id: VowId): boolean {
  if (chosen.includes(id)) {
    chosen = chosen.filter((vow) => vow !== id);
    return true;
  }
  if (chosen.length >= MOST_VOWS) {
    return false;
  }
  chosen = [...chosen, id];
  return true;
}
