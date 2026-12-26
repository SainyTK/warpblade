import { tech } from "../../../combat";
import { addDecoy, type Decoy, removeDecoy } from "../../../game/decoys";

const REACH = 64;

export interface Stone {
  x: number;
  y: number;
  struckFrom: number;
  blows: number;
}

const nothing = (): void => undefined;

export function lureFoes(stone: Stone): () => void {
  if (tech("br_es_stones") === 0) {
    return nothing;
  }
  const decoy: Decoy = {
    get x() {
      return stone.x;
    },
    y: stone.y,
    reach: REACH,
    struck(_damage, foe) {
      stone.struckFrom = (foe ? Math.sign(foe.x - stone.x) : 0) || 1;
    },
  };
  addDecoy(decoy);
  return () => removeDecoy(decoy);
}
